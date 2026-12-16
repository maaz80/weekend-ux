"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Maximize2, Minimize2, Send, X } from "lucide-react";
import { useLmsAuth } from "@/context/LmsAuthContext";
import { fetchLmsDirectMessages, sendLmsDirectMessage } from "@/utils/lmsApi";

const getInitials = (name = "U") =>
     String(name || "U")
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase())
          .join("") || "U";

const formatRelativeTime = (dateValue) => {
     if (!dateValue) return "recently";
     const diffSec = Math.max(0, Math.floor((Date.now() - new Date(dateValue).getTime()) / 1000));
     if (diffSec < 60) return "just now";
     const diffMin = Math.floor(diffSec / 60);
     if (diffMin < 60) return `${diffMin}m ago`;
     const diffHr = Math.floor(diffMin / 60);
     if (diffHr < 24) return `${diffHr}h ago`;
     const diffDay = Math.floor(diffHr / 24);
     if (diffDay < 30) return `${diffDay}d ago`;
     return new Date(dateValue).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

const formatMessageTime = (dateValue) => {
     if (!dateValue) return "";
     return new Date(dateValue).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
     });
};

function LmsDirectChatDialog({ lmsUser, activeChatMember, closeLmsChat, refreshLmsUnreadCount }) {
     const targetMemberId = String(activeChatMember?._id || activeChatMember?.id || "");
     const [peerMember, setPeerMember] = useState(activeChatMember);
     const [messages, setMessages] = useState([]);
     const [loading, setLoading] = useState(true);
     const [sending, setSending] = useState(false);
     const [draft, setDraft] = useState("");
     const [error, setError] = useState("");
     const [expanded, setExpanded] = useState(false);
     const bottomRef = useRef(null);
     const inputRef = useRef(null);

     useEffect(() => {
          if (!targetMemberId) return undefined;
          let active = true;

          fetchLmsDirectMessages(targetMemberId)
               .then((data) => {
                    if (!active) return;
                    if (data.member) setPeerMember(data.member);
                    setMessages(Array.isArray(data.messages) ? data.messages : []);
                    setError("");
                    refreshLmsUnreadCount();
               })
               .catch((err) => {
                    if (active) setError(err.message || "Failed to load chat");
               })
               .finally(() => {
                    if (active) setLoading(false);
               });

          const focusTimer = setTimeout(() => inputRef.current?.focus(), 80);

          const interval = setInterval(() => {
               fetchLmsDirectMessages(targetMemberId)
                    .then((data) => {
                         if (!active) return;
                         if (data.member) setPeerMember(data.member);
                         setMessages(Array.isArray(data.messages) ? data.messages : []);
                         refreshLmsUnreadCount();
                    })
                    .catch(() => {});
          }, 3500);

          return () => {
               active = false;
               clearTimeout(focusTimer);
               clearInterval(interval);
          };
     }, [targetMemberId, refreshLmsUnreadCount]);

     useEffect(() => {
          const onKeyDown = (e) => {
               if (e.key === "Escape") closeLmsChat();
          };
          window.addEventListener("keydown", onKeyDown);
          return () => window.removeEventListener("keydown", onKeyDown);
     }, [closeLmsChat]);

     useEffect(() => {
          bottomRef.current?.scrollIntoView({ behavior: "smooth" });
     }, [messages.length]);

     const displayMember = peerMember || activeChatMember;
     const firstName = String(displayMember?.name || "Member").trim().split(/\s+/)[0];

     const handleSend = async (e) => {
          e.preventDefault();
          const text = draft.trim();
          if (!text || sending || !targetMemberId) return;

          setSending(true);
          setError("");
          try {
               const res = await sendLmsDirectMessage(targetMemberId, text);
               if (res.message) {
                    setMessages((prev) => [...prev, res.message]);
               }
               setDraft("");
               inputRef.current?.focus();
          } catch (err) {
               setError(err.message || "Could not send message");
          } finally {
               setSending(false);
          }
     };

     return (
          <div
               className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 font-Barlow"
               onClick={(e) => {
                    if (e.target === e.currentTarget) closeLmsChat();
               }}
          >
               <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Chat with ${displayMember?.name || "Member"}`}
                    className={`w-full bg-white rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden flex flex-col transition-all duration-200 ${
                         expanded ? "max-w-2xl h-[min(680px,92vh)]" : "max-w-lg h-[min(560px,86vh)]"
                    }`}
               >
                    {/* Chat Header */}
                    <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-200 bg-white flex items-center justify-between gap-3 shrink-0">
                         <div className="flex items-center gap-3 min-w-0">
                              <div className="relative shrink-0">
                                   <div
                                        className={`w-10 h-10 rounded-full font-bold text-xs flex items-center justify-center ${
                                             displayMember?.role === "admin"
                                                  ? "bg-[#1C1C1C] text-[#F7C600]"
                                                  : "bg-[#F7C600] text-[#1C1C1C]"
                                        }`}
                                   >
                                        {getInitials(displayMember?.name)}
                                   </div>
                                   {displayMember?.isOnline && (
                                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
                                   )}
                              </div>

                              <div className="min-w-0">
                                   <div className="flex items-center gap-1.5 flex-wrap">
                                        <h3 className="text-sm font-bold text-[#1C1C1C] truncate">
                                             {displayMember?.name}
                                        </h3>
                                        {displayMember?.handle && (
                                             <span className="text-xs text-zinc-400 truncate">
                                                  {displayMember.handle}
                                             </span>
                                        )}
                                        {displayMember?.role === "admin" && (
                                             <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1C1C1C] text-[#F7C600]">
                                                  Admin
                                             </span>
                                        )}
                                   </div>
                                   <p className="text-[11px] text-zinc-500 flex items-center gap-1.5 mt-0.5">
                                        <span
                                             className={`w-1.5 h-1.5 rounded-full ${
                                                  displayMember?.isOnline ? "bg-emerald-500" : "bg-zinc-300"
                                             }`}
                                        />
                                        <span>
                                             {displayMember?.isOnline
                                                  ? "Online now"
                                                  : `Active ${formatRelativeTime(displayMember?.lastActiveAt)}`}
                                        </span>
                                   </p>
                              </div>
                         </div>

                         <div className="flex items-center gap-1 shrink-0">
                              <button
                                   type="button"
                                   onClick={() => setExpanded((prev) => !prev)}
                                   aria-label={expanded ? "Restore chat size" : "Expand chat"}
                                   className="p-2 rounded-lg text-zinc-400 hover:text-[#1C1C1C] hover:bg-[#F7F6F2] transition cursor-pointer"
                              >
                                   {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                              </button>
                              <button
                                   type="button"
                                   onClick={closeLmsChat}
                                   aria-label="Close chat"
                                   className="p-2 rounded-lg text-zinc-400 hover:text-[#1C1C1C] hover:bg-[#F7F6F2] transition cursor-pointer"
                              >
                                   <X className="w-4 h-4" />
                              </button>
                         </div>
                    </div>

                    {/* Messages Body */}
                    <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 bg-[#FAF9F6] space-y-3">
                         {error && (
                              <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl text-xs font-medium">
                                   {error}
                              </div>
                         )}

                         {loading ? (
                              <div className="space-y-3 py-4">
                                   <div className="h-10 w-2/3 bg-zinc-200/80 rounded-2xl animate-pulse" />
                                   <div className="h-10 w-1/2 bg-[#F7C600]/30 rounded-2xl ml-auto animate-pulse" />
                                   <div className="h-10 w-3/5 bg-zinc-200/80 rounded-2xl animate-pulse" />
                              </div>
                         ) : messages.length === 0 ? (
                              <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8">
                                   <div className="w-11 h-11 rounded-xl bg-[#1C1C1C] text-[#F7C600] font-Oswald font-bold text-sm flex items-center justify-center shadow-xs mb-3">
                                        UX
                                   </div>
                                   <div className="flex items-center gap-2 mb-4">
                                        <div className="w-10 h-10 rounded-full bg-[#F7C600] text-[#1C1C1C] font-bold text-xs flex items-center justify-center border-2 border-white shadow-xs">
                                             {getInitials(lmsUser?.name)}
                                        </div>
                                        <span className="w-6 h-6 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-zinc-500">
                                             <ArrowLeftRight className="w-3 h-3" />
                                        </span>
                                        <div
                                             className={`w-10 h-10 rounded-full font-bold text-xs flex items-center justify-center border-2 border-white shadow-xs ${
                                                  displayMember?.role === "admin"
                                                       ? "bg-[#1C1C1C] text-[#F7C600]"
                                                       : "bg-[#F7C600]/30 text-[#1C1C1C]"
                                             }`}
                                        >
                                             {getInitials(displayMember?.name)}
                                        </div>
                                   </div>
                                   <p className="text-sm font-semibold text-[#1C1C1C] max-w-xs">
                                        You and {displayMember?.name} know each other from Weekend UX
                                   </p>
                                   <p className="text-xs text-zinc-500 mt-1.5">
                                        You&apos;re about to break the ice!
                                   </p>
                              </div>
                         ) : (
                              messages.map((msg) => {
                                   const mine = Boolean(msg.isMine);
                                   return (
                                        <div
                                             key={msg._id}
                                             className={`flex flex-col ${mine ? "items-end" : "items-start"}`}
                                        >
                                             <div
                                                  className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words ${
                                                       mine
                                                            ? "bg-[#1C1C1C] text-white rounded-br-sm"
                                                            : "bg-white text-[#1C1C1C] border border-zinc-200 rounded-bl-sm shadow-2xs"
                                                  }`}
                                             >
                                                  {msg.text}
                                             </div>
                                             <span className="text-[10px] text-zinc-400 mt-1 px-1">
                                                  {formatMessageTime(msg.createdAt)}
                                             </span>
                                        </div>
                                   );
                              })
                         )}
                         <div ref={bottomRef} />
                    </div>

                    {/* Composer */}
                    <form
                         onSubmit={handleSend}
                         className="px-3.5 sm:px-4 py-3 bg-white border-t border-zinc-200 flex items-center gap-2 shrink-0"
                    >
                         <input
                              ref={inputRef}
                              type="text"
                              value={draft}
                              onChange={(e) => setDraft(e.target.value)}
                              placeholder={`Message ${firstName}...`}
                              maxLength={2000}
                              className="flex-1 h-10 px-3.5 rounded-xl bg-[#F7F6F2] border border-zinc-200 text-sm text-[#1C1C1C] placeholder:text-zinc-400 focus:outline-none focus:border-[#F7C600] focus:bg-white transition"
                         />
                         <button
                              type="submit"
                              disabled={!draft.trim() || sending}
                              className="h-10 px-4 rounded-xl bg-[#F7C600] hover:bg-[#e5b800] text-[#1C1C1C] text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                         >
                              <Send className="w-3.5 h-3.5" />
                              <span>{sending ? "Sending" : "Send"}</span>
                         </button>
                    </form>
               </div>
          </div>
     );
}

export default function LmsDirectChatModal() {
     const { lmsUser, activeChatMember, closeLmsChat, refreshLmsUnreadCount } = useLmsAuth();
     if (!activeChatMember) return null;

     const chatKey = String(activeChatMember._id || activeChatMember.id || "chat");

     return (
          <LmsDirectChatDialog
               key={chatKey}
               lmsUser={lmsUser}
               activeChatMember={activeChatMember}
               closeLmsChat={closeLmsChat}
               refreshLmsUnreadCount={refreshLmsUnreadCount}
          />
     );
}
