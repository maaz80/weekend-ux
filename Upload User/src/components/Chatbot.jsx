'use client';

import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import {
     Send,
     X,
     RotateCcw,
     Calendar,
     Phone,
     Mail,
     MessageSquare,
     Paperclip,
     FileText,
     Sparkles,
     Copy,
     Check,
     ArrowUpRight,
     Clock,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Logo from "@/app/assets/weekend-ux-logo.webp";
import { useHomeData } from "@/context/HomeDataContext";
import { useUserAuth } from "@/context/UserAuthContext";
import ObfuscatedEmail from "@/components/ui/ObfuscatedEmail";
import { getApiUrl } from "@/utils/api";
import { getUserToken } from "@/utils/auth";

const MAX_PDF_BYTES = 10 * 1024 * 1024;
const SESSION_STORAGE_KEY = "weekendux_ai_session_id";
const CHAT_STATE_PREFIX = "weekendux_ai_chat_";
const MAX_PERSISTED_MESSAGES = 30;

const QUICK_STARTER_PROMPTS = [
     "How many courses are there & which is the cheapest?",
     "Which courses do I have?",
     "I completed BCA — which course is best for me?",
     "Who teaches the courses?",
     "🤝 Book Free Counseling",
];

const PDF_QUICK_PROMPTS = [
     "Summarize this PDF in simple points",
     "Create 5 practice MCQs from this PDF",
     "Make short revision notes",
];

const COUNSELING_STEPS = [
     { id: "learning_goal", question: "Step 1 — What is your primary learning goal?", type: "single", options: ["Start a new career as a UI/UX Designer", "Master Figma & AI Design Tools", "Learn Web Development & AI", "Get 1-on-1 Placement & Interview Guidance"] },
     { id: "contact_name", question: "Step 2 — What is your full name?", type: "text", placeholder: "Enter your full name" },
     { id: "contact_email", question: "Step 3 — What is your email address?", type: "email", placeholder: "name@example.com" },
     { id: "contact_phone", question: "Step 4 — What is your 10-digit WhatsApp / Phone number?", type: "tel", placeholder: "10-digit mobile number" },
];

const WELCOME_MESSAGE = {
     id: "welcome",
     text: "👋 Welcome to **Weekend UX Genie**!\n\nAsk me anything about our courses, fees, trainers, your enrolled courses, or career guidance — or **upload a study PDF** to get summaries, notes, MCQs, and instant doubt resolution.",
     isBot: true,
     senderName: "Weekend UX Genie",
     options: QUICK_STARTER_PROMPTS,
     isWelcomeCard: true,
};

function getOrCreateSessionId() {
     if (typeof window === "undefined") return "guest_ssr";
     let id = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
     if (!id || id.length < 16) {
          if (window.crypto?.randomUUID) {
               id = `sess_${window.crypto.randomUUID().replace(/-/g, "")}`;
          } else {
               id = `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
          }
          window.sessionStorage.setItem(SESSION_STORAGE_KEY, id);
     }
     return id;
}

function validateGuidedField(type, val) {
     if (!val.trim()) return "Input cannot be empty.";
     if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())) {
          return "Please enter a valid email address.";
     }
     if (type === "tel" && val.replace(/\D/g, "").length < 10) {
          return "Phone number must be at least 10 digits.";
     }
     return null;
}

function ChatAvatar({ hasLogoImage, logoUrl }) {
     return (
          <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center p-1 shrink-0 shadow-xs border border-zinc-200 overflow-hidden">
               {hasLogoImage ? (
                    <img src={logoUrl} alt="Logo" width={24} height={24} className="w-full h-full object-contain" />
               ) : (
                    <Image src={Logo} alt="Logo" className="w-full h-full object-contain" />
               )}
          </div>
     );
}

export default function Chatbot({
     chatBgColor = "bg-white",
     headerBgColor = "bg-official",
     headerTextColor = "text-zinc-950",
     headerSubtextColor = "text-zinc-800",
     closeButtonColor = "text-zinc-950 hover:text-zinc-700",
     botBubbleClass = "bg-white text-neutral border border-zinc-200",
     userBubbleClass = "bg-official text-neutral font-medium",
     quickQuestionClass = "border-zinc-200 text-neutral bg-white hover:bg-gradient-to-r hover:from-zinc-800 hover:to-zinc-900 hover:text-white hover:border-zinc-800",
     inputBgClass = "bg-zinc-50 border border-zinc-200 focus-within:border-official",
     sendButtonColor = "text-zinc-700 hover:text-neutral",
}) {
     const { isChatbotOpen, setIsChatbotOpen, navbarData } = useHomeData();
     const { user } = useUserAuth();
     const ownerKey = user?._id ? `user_${user._id}` : "guest";
     const stateStorageKey = `${CHAT_STATE_PREFIX}${ownerKey}`;

     const [messages, setMessages] = useState([WELCOME_MESSAGE]);
     const [input, setInput] = useState("");
     const [inputError, setInputError] = useState("");
     const [isTyping, setIsTyping] = useState(false);
     const [copiedId, setCopiedId] = useState(null);

     // PDF study state
     const [pendingFile, setPendingFile] = useState(null);
     const [activePdf, setActivePdf] = useState(null);
     const [sessionId, setSessionId] = useState("");

     // Optional guided counseling state
     const [counselingStep, setCounselingStep] = useState(-1);
     const [counselingAnswers, setCounselingAnswers] = useState({});
     const [hydratedOwner, setHydratedOwner] = useState("");

     const chatEndRef = useRef(null);
     const fileInputRef = useRef(null);

     const hasLogoImage = Boolean(navbarData?.logo?.image && navbarData.logo.image.trim());
     const logoUrl = hasLogoImage ? navbarData.logo.image.trim() : "";

     useEffect(() => {
          setSessionId(getOrCreateSessionId());
     }, []);

     // Restore per-user / guest chat state across page navigation & reloads
     useEffect(() => {
          if (typeof window === "undefined") return;
          try {
               const raw = window.sessionStorage.getItem(stateStorageKey);
               if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed?.messages) && parsed.messages.length > 0) {
                         setMessages(parsed.messages);
                    } else {
                         setMessages([WELCOME_MESSAGE]);
                    }
                    setActivePdf(parsed?.activePdf || null);
               } else {
                    setMessages([WELCOME_MESSAGE]);
                    setActivePdf(null);
               }
          } catch {
               setMessages([WELCOME_MESSAGE]);
               setActivePdf(null);
          }
          setCounselingStep(-1);
          setCounselingAnswers({});
          setPendingFile(null);
          setInputError("");
          setHydratedOwner(ownerKey);
     }, [ownerKey, stateStorageKey]);

     // Save messages & activePdf in sessionStorage
     useEffect(() => {
          if (typeof window === "undefined" || hydratedOwner !== ownerKey) return;
          try {
               const payload = {
                    messages: messages.slice(-MAX_PERSISTED_MESSAGES),
                    activePdf,
               };
               window.sessionStorage.setItem(stateStorageKey, JSON.stringify(payload));
          } catch {
               // Ignore storage quota errors cleanly
          }
     }, [messages, activePdf, hydratedOwner, ownerKey, stateStorageKey]);

     useEffect(() => {
          chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
     }, [messages, isTyping]);

     const submitCounselingLead = async (leadAnswers) => {
          try {
               await fetch(getApiUrl("/api/leads"), {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                         name: leadAnswers.contact_name || "Chatbot Visitor",
                         email: leadAnswers.contact_email || "no-email@provided.com",
                         phone: leadAnswers.contact_phone || "",
                         source: "Chatbot Inquiry",
                         answers: leadAnswers,
                    }),
               });
               if (typeof window !== "undefined" && typeof window.gtag_report_conversion === "function") {
                    window.gtag_report_conversion();
               }
          } catch (error) {
               console.error("Error submitting chatbot lead:", error);
          }
     };

     const startCounselingFlow = () => {
          setCounselingStep(0);
          setCounselingAnswers({});
          const firstStep = COUNSELING_STEPS[0];
          setMessages((prev) => [
               ...prev,
               { id: Date.now().toString(), text: "🤝 Book Free Counseling", isBot: false },
               {
                    id: `bot_${firstStep.id}`,
                    questionId: firstStep.id,
                    text: firstStep.question,
                    isBot: true,
                    senderName: "Weekend UX Genie",
                    options: firstStep.options,
                    inputType: firstStep.type,
               },
          ]);
     };

     const advanceCounselingStep = (questionId, value) => {
          const updated = { ...counselingAnswers, [questionId]: value };
          setCounselingAnswers(updated);

          const nextIdx = counselingStep + 1;
          setCounselingStep(nextIdx);

          if (nextIdx < COUNSELING_STEPS.length) {
               const next = COUNSELING_STEPS[nextIdx];
               setMessages((prev) => [
                    ...prev,
                    {
                         id: `bot_${next.id}`,
                         questionId: next.id,
                         text: next.question,
                         isBot: true,
                         senderName: "Weekend UX Genie",
                         options: next.options || null,
                         inputType: next.type,
                         placeholder: next.placeholder || "",
                    },
               ]);
          } else {
               setCounselingStep(-1);
               setMessages((prev) => [
                    ...prev,
                    {
                         id: "exit_card",
                         text: "🎉 Thank you! Our Weekend UX advisor will contact you shortly.",
                         isBot: true,
                         senderName: "Weekend UX Genie",
                         isExitCard: true,
                    },
               ]);
               submitCounselingLead(updated);
          }
     };

     const sendToAiAgent = async (textOverride = null) => {
          const rawText = (textOverride !== null ? textOverride : input).trim();
          const fileToUpload = pendingFile;

          if ((!rawText && !fileToUpload) || isTyping) return;

          setInputError("");
          if (textOverride === null) setInput("");
          setPendingFile(null);

          const displayText = fileToUpload
               ? `${rawText || "Summarize this PDF and tell me key topics."}\n\n📎 Attached: ${fileToUpload.name}`
               : rawText;

          const userMsg = {
               id: Date.now().toString(),
               text: displayText,
               isBot: false,
          };

          const historyPayload = messages
               .filter((m) => m.id !== "welcome" && !m.isExitCard && !m.isError && m.text)
               .slice(-12)
               .map((m) => ({
                    role: m.isBot ? "model" : "user",
                    text: m.text,
               }));

          setMessages((prev) => [
               ...prev.map((m) => (m.isWelcomeCard ? { ...m, options: null } : m)),
               userMsg,
          ]);
          setIsTyping(true);

          try {
               const token = getUserToken();
               const currentSessionId = sessionId || getOrCreateSessionId();
               const headers = {};
               if (token) {
                    headers.Authorization = `Bearer ${token}`;
               }

               let fetchOptions;
               if (fileToUpload) {
                    const formData = new FormData();
                    formData.append("message", rawText);
                    formData.append("sessionId", currentSessionId);
                    formData.append("history", JSON.stringify(historyPayload));
                    if (activePdf?.pdfId) formData.append("activePdfId", activePdf.pdfId);
                    formData.append("pdf", fileToUpload);

                    fetchOptions = { method: "POST", headers, body: formData };
               } else {
                    headers["Content-Type"] = "application/json";
                    fetchOptions = {
                         method: "POST",
                         headers,
                         body: JSON.stringify({
                              message: rawText,
                              sessionId: currentSessionId,
                              activePdfId: activePdf?.pdfId || undefined,
                              history: historyPayload,
                         }),
                    };
               }

               const res = await fetch(getApiUrl("/api/ai/chat"), fetchOptions);
               let data = null;
               try {
                    data = await res.json();
               } catch {
                    data = null;
               }

               const friendlyFallbackText =
                    "I'm assisting several students right now — please give me a moment and try again! Meanwhile, you can explore all programs on [Explore Courses](/courses), click **🤝 Book Free Counseling**, or reach our team on **+91 9599272764**.";

               if (!res.ok || !data?.reply) {
                    setMessages((prev) => [
                         ...prev,
                         {
                              id: `ai_${Date.now()}`,
                              text: friendlyFallbackText,
                              isBot: true,
                              isError: true,
                              senderName: "Weekend UX Genie",
                              options: ["🤝 Book Free Counseling"],
                         },
                    ]);
                    return;
               }

               if (data.sessionId && typeof window !== "undefined") {
                    setSessionId(data.sessionId);
                    window.sessionStorage.setItem(SESSION_STORAGE_KEY, data.sessionId);
               }
               if (data.activePdf) {
                    setActivePdf(data.activePdf);
               }

               setMessages((prev) => [
                    ...prev,
                    {
                         id: `ai_${Date.now()}`,
                         text: data.reply,
                         isBot: true,
                         isError: Boolean(data.fallback),
                         senderName: "Weekend UX Genie",
                         recommendedCourses: Array.isArray(data.recommendedCourses) ? data.recommendedCourses : [],
                         options: data.activePdf && fileToUpload ? PDF_QUICK_PROMPTS : null,
                    },
               ]);
          } catch {
               setMessages((prev) => [
                    ...prev,
                    {
                         id: `ai_${Date.now()}`,
                         text: "I'm having a quick connection hiccup right now — please try again in a moment! You can also explore [Explore Courses](/courses), click **🤝 Book Free Counseling**, or call/WhatsApp **+91 9599272764**.",
                         isBot: true,
                         isError: true,
                         senderName: "Weekend UX Genie",
                         options: ["🤝 Book Free Counseling"],
                    },
               ]);
          } finally {
               setIsTyping(false);
          }
     };

     const handleOptionClick = (msg, optionValue) => {
          setInputError("");
          setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, options: null } : m)));

          if (optionValue === "🤝 Book Free Counseling") {
               startCounselingFlow();
               return;
          }

          if (counselingStep >= 0 && msg.questionId) {
               setMessages((prev) => [...prev, { id: Date.now().toString(), text: optionValue, isBot: false }]);
               setTimeout(() => advanceCounselingStep(msg.questionId, optionValue), 250);
               return;
          }

          sendToAiAgent(optionValue);
     };

     const handleFormSubmit = (e) => {
          e.preventDefault();
          if (isTyping) return;

          const activeStep = counselingStep >= 0 && counselingStep < COUNSELING_STEPS.length
               ? COUNSELING_STEPS[counselingStep]
               : null;

          if (activeStep && ["text", "email", "tel"].includes(activeStep.type)) {
               const err = validateGuidedField(activeStep.type, input);
               if (err) {
                    setInputError(err);
                    return;
               }
               const val = input.trim();
               setInput("");
               setInputError("");
               setMessages((prev) => [...prev, { id: Date.now().toString(), text: val, isBot: false }]);
               setTimeout(() => advanceCounselingStep(activeStep.id, val), 250);
               return;
          }

          sendToAiAgent();
     };

     const handlePdfChange = (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;

          if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
               setInputError("Only PDF (.pdf) files are supported.");
               return;
          }
          if (file.size > MAX_PDF_BYTES) {
               setInputError("PDF size must be 10 MB or smaller.");
               return;
          }

          setInputError("");
          setPendingFile(file);
     };

     const handleCopyReply = async (msgId, text) => {
          try {
               await navigator.clipboard.writeText(text);
               setCopiedId(msgId);
               setTimeout(() => setCopiedId((prev) => (prev === msgId ? null : prev)), 2000);
          } catch {
               // Ignore clipboard errors in restricted contexts
          }
     };

     const resetChat = () => {
          setMessages([WELCOME_MESSAGE]);
          setInput("");
          setInputError("");
          setPendingFile(null);
          setActivePdf(null);
          setCounselingStep(-1);
          setCounselingAnswers({});
          setCopiedId(null);

          if (typeof window !== "undefined") {
               window.sessionStorage.removeItem(stateStorageKey);
          }

          const token = getUserToken();
          const currentSessionId = sessionId || getOrCreateSessionId();
          fetch(getApiUrl("/api/ai/reset"), {
               method: "POST",
               headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
               },
               body: JSON.stringify({ sessionId: currentSessionId }),
          }).catch(() => {});
     };

     const activeCounselingStep = counselingStep >= 0 && counselingStep < COUNSELING_STEPS.length
          ? COUNSELING_STEPS[counselingStep]
          : null;

     let inputPlaceholder = "Ask about courses, fees, or upload a PDF...";
     if (activeCounselingStep) {
          inputPlaceholder = activeCounselingStep.placeholder || "Type your answer...";
     } else if (pendingFile) {
          inputPlaceholder = `Ask a question about ${pendingFile.name}...`;
     } else if (activePdf) {
          inputPlaceholder = `Ask anything about ${activePdf.fileName}...`;
     }

     return (
          <div
               className={`fixed right-4 md:right-10 z-99998 w-[calc(100%-2rem)] sm:w-104 h-140 max-h-[calc(100vh-110px)] ${chatBgColor} rounded-xl shadow-2xl flex flex-col overflow-hidden transition-all duration-500 ease-in-out border border-zinc-200/80 ${isChatbotOpen
                    ? "bottom-14 translate-y-0 opacity-100 pointer-events-auto"
                    : "bottom-0 translate-y-[calc(100%+56px)] opacity-0 pointer-events-none"
                    }`}
          >
               {/* HEADER */}
               <div className={`${headerBgColor} px-4 py-3 flex items-center justify-between border-b border-official/20 select-none`}>
                    <div className="flex items-center gap-3">
                         <div className="w-9 h-9 p-2 rounded-full bg-white flex items-center justify-center shrink-0 overflow-hidden shadow-sm border border-zinc-200">
                              {hasLogoImage ? (
                                   <img src={logoUrl} alt="Logo" width={36} height={36} className="w-full h-full object-contain" />
                              ) : (
                                   <Image src={Logo} alt="Weekend UX Logo" className="w-full h-full object-contain" />
                              )}
                         </div>
                         <div className="flex flex-col text-left">
                              <span className={`${headerTextColor} text-base leading-tight font-bold flex items-center gap-1.5`}>
                                   Weekend UX Genie
                                   <Sparkles size={14} className="opacity-80" />
                              </span>
                              <span className={`${headerSubtextColor} text-[11px] leading-tight mt-0.5 font-medium flex items-center gap-1.5`}>
                                   <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                                   AI Study &amp; Course Assistant
                              </span>
                         </div>
                    </div>
                    <div className="flex items-center gap-1">
                         {messages.length > 1 && (
                              <button
                                   type="button"
                                   onClick={resetChat}
                                   className={`${closeButtonColor} p-1.5 rounded-full cursor-pointer transition-colors`}
                                   title="Reset Conversation"
                                   aria-label="Reset chat"
                              >
                                   <RotateCcw size={16} />
                              </button>
                         )}
                         <button
                              type="button"
                              onClick={() => setIsChatbotOpen(false)}
                              className={`${closeButtonColor} transition-all duration-300 hover:rotate-90 p-1.5 rounded-full cursor-pointer`}
                              aria-label="Close chat"
                         >
                              <X size={18} strokeWidth={2.5} />
                         </button>
                    </div>
               </div>

               {/* CHAT BODY */}
               <div className="flex-1 overflow-y-auto p-4 bg-zinc-50/70 flex flex-col gap-3 scrollbar-thin">
                    {messages.map((m, i) => {
                         const showAvatar = m.isBot && (i === 0 || !messages[i - 1]?.isBot);
                         const canCopy = m.isBot && !m.isWelcomeCard && !m.isExitCard && !m.isError && m.text;

                         return (
                              <div key={m.id || i} className={`flex flex-col ${m.isBot ? "items-start" : "items-end"} w-full`}>
                                   {showAvatar && (
                                        <div className="flex items-center gap-2 mb-1 select-none">
                                             <ChatAvatar hasLogoImage={hasLogoImage} logoUrl={logoUrl} />
                                             <span className="text-[11px] font-bold text-neutral-800">{m.senderName || "Weekend UX Genie"}</span>
                                        </div>
                                   )}

                                   {m.isExitCard ? (
                                        <div className="w-full space-y-3 mt-1">
                                             <div className="bg-amber-50/80 border border-amber-200/80 rounded-lg p-3.5 text-xs text-neutral space-y-2.5 shadow-xs text-left">
                                                  <p className="font-bold text-neutral text-sm">🎉 Thank You!</p>
                                                  <p className="text-zinc-700 leading-relaxed">
                                                       Our Weekend UX advisor has received your details and will reach out shortly.
                                                  </p>
                                                  <div className="text-xs space-y-1.5 pt-2 border-t border-amber-200/60 text-zinc-800">
                                                       <div className="flex items-center gap-2">
                                                            <Phone size={13} className="text-neutral shrink-0" />
                                                            <span>Call:</span>
                                                            <a href="tel:+919599272764" className="font-semibold underline hover:text-official transition-colors">+91 95992 72764</a>
                                                       </div>
                                                       <div className="flex items-center gap-2">
                                                            <Mail size={13} className="text-neutral shrink-0" />
                                                            <span>Email:</span>
                                                            <ObfuscatedEmail email="info@weekendux.in" className="font-semibold underline hover:text-official transition-colors">info@weekendux.in</ObfuscatedEmail>
                                                       </div>
                                                  </div>
                                             </div>
                                             <div className="grid grid-cols-2 gap-1.5">
                                                  <button
                                                       type="button"
                                                       onClick={resetChat}
                                                       className="bg-white hover:bg-zinc-900 hover:text-white text-neutral text-[11px] py-2 px-2.5 rounded-md font-semibold cursor-pointer transition-all border border-zinc-200 flex items-center justify-center gap-1.5"
                                                  >
                                                       <RotateCcw size={13} />
                                                       New Chat
                                                  </button>
                                                  <Link
                                                       href="/courses"
                                                       onClick={() => setIsChatbotOpen(false)}
                                                       className="bg-white hover:bg-zinc-900 hover:text-white text-neutral text-[11px] py-2 px-2.5 rounded-md font-semibold cursor-pointer transition-all border border-zinc-200 flex items-center justify-center gap-1.5"
                                                  >
                                                       <Calendar size={13} />
                                                       Explore Courses
                                                  </Link>
                                                  <a
                                                       href="https://wa.me/919599272764?text=Hi%20Weekend%20UX"
                                                       target="_blank"
                                                       rel="noopener noreferrer"
                                                       className="col-span-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] py-2 px-2.5 rounded-md font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5"
                                                  >
                                                       <MessageSquare size={13} />
                                                       WhatsApp Advisor
                                                  </a>
                                             </div>
                                        </div>
                                   ) : (
                                        <div
                                             className={`p-3 rounded-xl text-[13px] leading-relaxed max-w-[88%] text-left wrap-break-word ${m.isBot
                                                  ? `${botBubbleClass} font-normal text-zinc-800 shadow-xs`
                                                  : `${userBubbleClass} shadow-xs self-end ml-auto whitespace-pre-line`
                                                  }`}
                                        >
                                             {m.isBot ? (
                                                  <>
                                                       <ReactMarkdown
                                                            components={{
                                                                 p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                                                                 ul: ({ children }) => <ul className="list-disc pl-4 mb-2 space-y-1 last:mb-0">{children}</ul>,
                                                                 ol: ({ children }) => <ol className="list-decimal pl-4 mb-2 space-y-1 last:mb-0">{children}</ol>,
                                                                 li: ({ children }) => <li className="leading-snug">{children}</li>,
                                                                 strong: ({ children }) => <strong className="font-bold text-zinc-950">{children}</strong>,
                                                                 a: ({ href = "", children }) => {
                                                                      if (href.startsWith("/")) {
                                                                           return (
                                                                                <Link
                                                                                     href={href}
                                                                                     onClick={() => setIsChatbotOpen(false)}
                                                                                     className="text-blue-600 font-semibold underline hover:text-blue-800"
                                                                                >
                                                                                     {children}
                                                                                </Link>
                                                                           );
                                                                      }
                                                                      return (
                                                                           <a
                                                                                href={href}
                                                                                target="_blank"
                                                                                rel="noopener noreferrer"
                                                                                className="text-blue-600 font-semibold underline hover:text-blue-800"
                                                                           >
                                                                                {children}
                                                                           </a>
                                                                      );
                                                                 },
                                                            }}
                                                       >
                                                            {m.text}
                                                       </ReactMarkdown>

                                                       {canCopy && (
                                                            <div className="mt-2 pt-1.5 border-t border-zinc-100 flex justify-end">
                                                                 <button
                                                                      type="button"
                                                                      onClick={() => handleCopyReply(m.id, m.text)}
                                                                      className="inline-flex items-center gap-1 text-[10px] font-medium text-zinc-400 hover:text-zinc-700 cursor-pointer transition-colors"
                                                                      aria-label="Copy response"
                                                                 >
                                                                      {copiedId === m.id ? (
                                                                           <>
                                                                                <Check size={11} className="text-emerald-600" />
                                                                                <span className="text-emerald-600">Copied</span>
                                                                           </>
                                                                      ) : (
                                                                           <>
                                                                                <Copy size={11} />
                                                                                <span>Copy</span>
                                                                           </>
                                                                      )}
                                                                 </button>
                                                            </div>
                                                       )}
                                                  </>
                                             ) : (
                                                  m.text
                                             )}
                                        </div>
                                   )}

                                   {/* Rich Course Mini-Cards */}
                                   {m.isBot && Array.isArray(m.recommendedCourses) && m.recommendedCourses.length > 0 && (
                                        <div className="mt-2 flex flex-col gap-1.5 w-full max-w-[88%]">
                                             {m.recommendedCourses.map((course) => (
                                                  <Link
                                                       key={course.slug}
                                                       href={course.url || `/courses/${course.slug}`}
                                                       onClick={() => setIsChatbotOpen(false)}
                                                       className="group flex items-center justify-between gap-2.5 bg-white border border-zinc-200 hover:border-zinc-400 rounded-lg px-3 py-2 shadow-2xs transition-all text-left"
                                                  >
                                                       <div className="min-w-0">
                                                            <p className="text-xs font-semibold text-zinc-900 truncate">
                                                                 {course.title}
                                                            </p>
                                                            <div className="flex items-center gap-2 text-[11px] text-zinc-500 mt-0.5">
                                                                 {course.priceDisplay && (
                                                                      <span className="font-semibold text-zinc-800">{course.priceDisplay}</span>
                                                                 )}
                                                                 {course.duration && (
                                                                      <span className="inline-flex items-center gap-1">
                                                                           <Clock size={10} />
                                                                           {course.duration}
                                                                      </span>
                                                                 )}
                                                            </div>
                                                       </div>
                                                       <span className="shrink-0 w-6 h-6 rounded-full bg-zinc-100 group-hover:bg-official text-zinc-700 group-hover:text-neutral flex items-center justify-center transition-colors">
                                                            <ArrowUpRight size={13} />
                                                       </span>
                                                  </Link>
                                             ))}
                                        </div>
                                   )}

                                   {m.options && (
                                        <div className="flex flex-wrap gap-1.5 mt-2 w-full max-w-[96%] items-start">
                                             {m.options.map((opt, oIdx) => (
                                                  <button
                                                       key={oIdx}
                                                       type="button"
                                                       onClick={() => handleOptionClick(m, opt)}
                                                       className={`${quickQuestionClass} normal-case transition-all duration-200 text-[11px] font-semibold px-3 py-1.5 rounded-full text-left cursor-pointer shadow-xs border inline-flex items-center gap-1 hover:scale-[1.02]`}
                                                  >
                                                       <span>{opt}</span>
                                                  </button>
                                             ))}
                                        </div>
                                   )}
                              </div>
                         );
                    })}

                    {isTyping && (
                         <div className="flex items-start gap-2.5 w-full max-w-[85%] self-start mr-auto">
                              <ChatAvatar hasLogoImage={hasLogoImage} logoUrl={logoUrl} />
                              <div className="flex flex-col gap-1 text-left">
                                   <span className="text-[11px] font-bold text-neutral-800">Weekend UX Genie</span>
                                   <div className={`${botBubbleClass} p-2.5 rounded-md shadow-xs flex items-center space-x-1.5 w-14 h-8 justify-center`}>
                                        <div className="w-1.5 h-1.5 bg-neutral rounded-full animate-bounce" style={{ animationDelay: "0ms", animationDuration: "0.6s" }}></div>
                                        <div className="w-1.5 h-1.5 bg-neutral rounded-full animate-bounce" style={{ animationDelay: "150ms", animationDuration: "0.6s" }}></div>
                                        <div className="w-1.5 h-1.5 bg-neutral rounded-full animate-bounce" style={{ animationDelay: "300ms", animationDuration: "0.6s" }}></div>
                                   </div>
                              </div>
                         </div>
                    )}

                    <div ref={chatEndRef} />
               </div>

               {/* ACTIVE OR PENDING PDF CHIP */}
               {(pendingFile || activePdf) && (
                    <div className="px-3 py-1.5 bg-zinc-100 border-t border-zinc-200 flex items-center justify-between gap-2 text-[11px] text-zinc-700">
                         <div className="flex items-center gap-1.5 min-w-0">
                              <FileText size={13} className="text-neutral shrink-0" />
                              <span className="truncate font-semibold">
                                   {pendingFile ? `Ready to send: ${pendingFile.name}` : `Active PDF: ${activePdf.fileName}${activePdf.totalPages ? ` (${activePdf.totalPages}p)` : ""}`}
                              </span>
                         </div>
                         <button
                              type="button"
                              onClick={() => {
                                   if (pendingFile) setPendingFile(null);
                                   else setActivePdf(null);
                              }}
                              className="text-zinc-500 hover:text-zinc-900 p-0.5 cursor-pointer shrink-0"
                              aria-label="Remove PDF"
                         >
                              <X size={13} />
                         </button>
                    </div>
               )}

               {/* ERROR NOTIFICATION */}
               {inputError && (
                    <div className="text-[11px] text-red-600 px-4 py-1.5 font-semibold bg-red-50 border-t border-red-100 text-left flex items-center gap-1.5">
                         <span>⚠️</span> {inputError}
                    </div>
               )}

               {/* INPUT FORM */}
               <form onSubmit={handleFormSubmit} className="p-3 bg-white border-t border-zinc-100 flex gap-2 items-center">
                    <input
                         ref={fileInputRef}
                         type="file"
                         accept="application/pdf,.pdf"
                         onChange={handlePdfChange}
                         className="hidden"
                    />
                    <div className={`relative flex-1 flex items-center rounded-lg ${inputBgClass} transition-all duration-300 px-2.5 py-2 gap-2`}>
                         <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              disabled={isTyping || Boolean(activeCounselingStep)}
                              className={`p-1 rounded-md transition-colors ${isTyping || activeCounselingStep
                                   ? "text-zinc-300 cursor-not-allowed"
                                   : "text-zinc-500 hover:text-neutral cursor-pointer"
                                   }`}
                              title="Attach study PDF (max 10 MB)"
                              aria-label="Attach PDF"
                         >
                              <Paperclip size={16} />
                         </button>
                         <input
                              type="text"
                              value={input}
                              disabled={isTyping}
                              onChange={(e) => {
                                   setInput(e.target.value);
                                   if (inputError) setInputError("");
                              }}
                              placeholder={inputPlaceholder}
                              className="flex-1 outline-none text-xs text-neutral bg-transparent placeholder:text-zinc-400"
                         />
                         <button
                              type="submit"
                              disabled={isTyping || (!input.trim() && !pendingFile)}
                              className={`transition-all p-1 rounded-md ${isTyping || (!input.trim() && !pendingFile)
                                   ? "text-zinc-300 cursor-not-allowed"
                                   : `${sendButtonColor} cursor-pointer hover:scale-105`
                                   }`}
                              aria-label="Send Message"
                         >
                              <Send size={16} />
                         </button>
                    </div>
               </form>
          </div>
     );
}
