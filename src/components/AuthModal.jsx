'use client';

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
const defaultLoginImage = "/images/weekend-ux-login-decorative-image.webp";
import { Mail, User, X, KeyRound, Phone, Lock, ArrowRight } from "lucide-react";
import { signupUser, loginUser, sendAuthOTP } from "@/utils/auth.js";
import { getApiUrl } from "@/utils/api.js";
import Button from "@/components/ui/Button";
import { useHomeData } from "@/context/HomeDataContext";
import { useUserAuth } from "@/context/UserAuthContext";

const AuthModal = ({
     isOpen,
     onClose,
     onAuthSuccess,
     sendOtpFn = sendAuthOTP,
     loginFn = loginUser,
     signupFn = signupUser,
     onRefreshAuth,
     loginTitle = "Welcome Back",
     signupTitle = "Create Account",
     loginSubtitle = "Sign in with your email and we'll send you an OTP.",
     signupSubtitle = "Enter your details and we'll send you an OTP.",
     allowSignup = true,
     requireCoursePurchase = false,
     portalBadge = "",
     checkboxId = "auth-agree-terms",
     backdropBgColor = "bg-black/60 backdrop-blur-sm",
     modalBgColor = "bg-[#F7F6F2]",
     titleColor = "text-[#1C1C1C]",
     titleTextSize = "text-[28px] md:text-[38px]",
     labelColor = "text-[#2A2B30]",
     inputBgColor = "bg-white",
     inputTextColor = "text-[#1C1C1C]",
     inputBorderColor = "border-zinc-200",
     inputFocusColor = "focus:border-official focus:ring-1 focus:ring-official",
     submitButtonClass = "",
     toggleTextColor = "text-zinc-500",
     toggleLinkColor = "text-[#1C1C1C] hover:text-zinc-700 underline cursor-pointer font-bold",
     agreeTermsColor = "accent-official cursor-pointer",
}) => {
     const { navbarData } = useHomeData();
     const { user, refreshUser } = useUserAuth();
     const [remoteImages, setRemoteImages] = useState(null);

     const loginDesktopSource =
          remoteImages !== null
               ? remoteImages.login
               : navbarData?.authDecorativeImage;
     const loginMobileSource =
          remoteImages !== null
               ? remoteImages.loginMobile
               : navbarData?.authMobileDecorativeImage;
     const signupDesktopSource =
          remoteImages !== null
               ? remoteImages.signup
               : navbarData?.authSignupDecorativeImage;
     const signupMobileSource =
          remoteImages !== null
               ? remoteImages.signupMobile
               : navbarData?.authSignupMobileDecorativeImage;

     const loginDecorativeImage = loginDesktopSource || defaultLoginImage;
     const signupDecorativeImage = signupDesktopSource || loginDecorativeImage;
     const loginMobileDecorativeImage = loginMobileSource || loginDecorativeImage;
     const signupMobileDecorativeImage =
          signupMobileSource || signupDesktopSource || loginMobileSource || loginDecorativeImage;

     const [authMode, setAuthMode] = useState("login"); // "login", "signup"
     const [loading, setLoading] = useState(false);
     const [error, setError] = useState("");
     const [successMessage, setSuccessMessage] = useState("");
     const [coursePurchaseRequired, setCoursePurchaseRequired] = useState(false);
     const [dismissedPreCheck, setDismissedPreCheck] = useState(false);
     const [checkedEmail, setCheckedEmail] = useState("");

     const [otpSent, setOtpSent] = useState(false);
     const [otpSending, setOtpSending] = useState(false);
     const [resendTimer, setResendTimer] = useState(0);
     const timerRef = useRef(null);

     const [formData, setFormData] = useState({
          name: "",
          email: "",
          phone: "",
          otp: "",
          agreeTerms: true,
     });

     const activeDesktopImage =
          authMode === "signup" ? signupDecorativeImage : loginDecorativeImage;
     const activeMobileImage =
          authMode === "signup" ? signupMobileDecorativeImage : loginMobileDecorativeImage;

     const startResendTimer = () => {
          setResendTimer(60);
          if (timerRef.current) clearInterval(timerRef.current);
          timerRef.current = setInterval(() => {
               setResendTimer((prev) => {
                    if (prev <= 1) {
                         if (timerRef.current) clearInterval(timerRef.current);
                         return 0;
                    }
                    return prev - 1;
               });
          }, 1000);
     };

     useEffect(() => {
          return () => {
               if (timerRef.current) clearInterval(timerRef.current);
          };
     }, []);

     // Fetch latest login & signup decorative images from backend when modal opens
     useEffect(() => {
          if (!isOpen) return;
          let isMounted = true;

          const fetchAuthImages = async () => {
               try {
                    const res = await fetch(getApiUrl("/navbar"), { cache: "no-store" });
                    if (!res.ok) return;
                    const data = await res.json();
                    if (!isMounted || !data) return;
                    setRemoteImages({
                         login: data.authDecorativeImage || "",
                         loginMobile: data.authMobileDecorativeImage || "",
                         signup: data.authSignupDecorativeImage || "",
                         signupMobile: data.authSignupMobileDecorativeImage || "",
                    });
               } catch {
                    // Silently fall back to SSR/context navbarData images
               }
          };

          fetchAuthImages();
          return () => {
               isMounted = false;
          };
     }, [isOpen]);

     const resetModalState = () => {
          setAuthMode("login");
          setError("");
          setSuccessMessage("");
          setCoursePurchaseRequired(false);
          setDismissedPreCheck(false);
          setCheckedEmail("");
          setOtpSent(false);
          setOtpSending(false);
          setResendTimer(0);
          if (timerRef.current) clearInterval(timerRef.current);
          setFormData({
               name: "",
               email: "",
               phone: "",
               otp: "",
               agreeTerms: true,
          });
     };

     const handleClose = () => {
          resetModalState();
          onClose?.();
     };

     useEffect(() => {
          const html = document.documentElement;

          if (isOpen) {
               const scrollbarWidth = window.innerWidth - html.clientWidth;
               html.style.overflow = "hidden";
               html.style.paddingRight = `${scrollbarWidth}px`;
          } else {
               html.style.overflow = "";
               html.style.paddingRight = "";
          }

          return () => {
               html.style.overflow = "";
               html.style.paddingRight = "";
          };
     }, [isOpen]);

     const validateName = (name) => {
          const trimmed = name?.trim() || "";
          return trimmed.length >= 2 && /^[A-Za-z]+(?: [A-Za-z]+)*$/.test(trimmed);
     };

     const validatePhone = (phone) => {
          const cleaned = (phone || "").replace(/\D/g, "");
          return /^[6-9]\d{9}$/.test(cleaned);
     };

     const handleChange = (e) => {
          const { name, value, type, checked } = e.target;
          let nextValue = type === "checkbox" ? checked : value;

          if (name === "phone") {
               nextValue = nextValue.replace(/\D/g, "").slice(0, 10);
          }

          setFormData((prev) => ({
               ...prev,
               [name]: nextValue,
          }));
          setError("");
          setSuccessMessage("");
     };

     const handleSendOTP = async (e) => {
          if (e) e.preventDefault();

          if (authMode === "signup") {
               if (!validateName(formData.name)) {
                    setError("Please enter a valid full name");
                    return;
               }

               if (!validatePhone(formData.phone)) {
                    setError("Please enter a valid 10-digit mobile number");
                    return;
               }
          }

          if (!formData.email || !/^\S+@\S+\.\S+$/.test(formData.email)) {
               setError("Please provide a valid email address");
               return;
          }

          if (!formData.agreeTerms) {
               setError("Please agree to Terms & Conditions");
               return;
          }

          setOtpSending(true);
          setError("");
          setSuccessMessage("");

          try {
               await sendOtpFn(formData.email, authMode);
               setOtpSent(true);
               setSuccessMessage("Verification OTP code has been sent to your email");
               startResendTimer();
          } catch (err) {
               if (requireCoursePurchase && (err.requiresCoursePurchase || err.status === 403)) {
                    setCheckedEmail(formData.email.trim());
                    setCoursePurchaseRequired(true);
                    setError("");
                    setSuccessMessage("");
               } else if (allowSignup && (err.shouldSignup || err.status === 404)) {
                    setAuthMode("signup");
                    setError(err.message || "Account not found. Please sign up first.");
               } else if (allowSignup && err.shouldLogin) {
                    setAuthMode("login");
                    setError(err.message || "Account already exists. Please log in instead.");
               } else {
                    setError(err.message || "Failed to send verification OTP");
               }
          } finally {
               setOtpSending(false);
          }
     };

     const handleSubmit = async (e) => {
          e.preventDefault();
          setError("");
          setSuccessMessage("");

          if (!otpSent) {
               await handleSendOTP();
               return;
          }

          setLoading(true);

          try {
               if (authMode === "signup") {
                    if (!validateName(formData.name)) {
                         setError("Please enter a valid full name");
                         setLoading(false);
                         return;
                    }

                    if (!validatePhone(formData.phone)) {
                         setError("Please enter a valid 10-digit mobile number");
                         setLoading(false);
                         return;
                    }

                    if (!formData.email || !formData.otp) {
                         setError("Please fill in all required fields");
                         setLoading(false);
                         return;
                    }
                    if (!formData.agreeTerms) {
                         setError("Please agree to Terms & Conditions");
                         setLoading(false);
                         return;
                    }

                    await signupFn(
                         formData.name.trim(),
                         formData.email.trim(),
                         formData.phone.replace(/\D/g, ""),
                         formData.otp
                    );
                    if (onRefreshAuth) {
                         await onRefreshAuth();
                    } else {
                         await refreshUser();
                    }

                    handleClose();
                    onAuthSuccess?.();
               } else if (authMode === "login") {
                    if (!formData.email || !formData.otp) {
                         setError("Please enter email and verification OTP");
                         setLoading(false);
                         return;
                    }

                    await loginFn(formData.email, formData.otp);
                    if (onRefreshAuth) {
                         await onRefreshAuth();
                    } else {
                         await refreshUser();
                    }

                    handleClose();
                    onAuthSuccess?.();
               }
          } catch (err) {
               if (requireCoursePurchase && (err.requiresCoursePurchase || err.status === 403)) {
                    setCheckedEmail(formData.email.trim());
                    setCoursePurchaseRequired(true);
                    setOtpSent(false);
                    setError("");
                    setSuccessMessage("");
               } else if (
                    allowSignup &&
                    err.message &&
                    (err.message.toLowerCase().includes("sign up first") ||
                         err.message.toLowerCase().includes("not found"))
               ) {
                    setAuthMode("signup");
                    setOtpSent(false);
                    setError(err.message || "Account not found with this email. Please sign up first.");
               } else {
                    setError(err.message || "An error occurred");
               }
          } finally {
               setLoading(false);
          }
     };

     const switchMode = (nextMode) => {
          setAuthMode(nextMode);
          setError("");
          setSuccessMessage("");
          setOtpSent(false);
     };

     const userHasNoUnlockedCourses = Boolean(
          requireCoursePurchase &&
          user &&
          (!Array.isArray(user.enrolledCourses) || user.enrolledCourses.length === 0)
     );
     const showCoursePurchaseNotice =
          requireCoursePurchase &&
          (coursePurchaseRequired || (userHasNoUnlockedCourses && !dismissedPreCheck));
     const blockedEmailDisplay = checkedEmail || (userHasNoUnlockedCourses ? user?.email || "" : "");

     const supportPhone = navbarData?.topBar?.phone?.trim() || "+91 9599272764";
     const supportEmail = navbarData?.topBar?.email?.trim() || "info@weekendux.in";
     const supportPhoneHref = `tel:${supportPhone.replace(/[^\d+]/g, "")}`;

     const handleRetryDifferentEmail = () => {
          setCoursePurchaseRequired(false);
          setDismissedPreCheck(true);
          setCheckedEmail("");
          setError("");
          setSuccessMessage("");
          setOtpSent(false);
          setFormData((prev) => ({ ...prev, otp: "" }));
     };

     return (
          <div
               className={`fixed inset-0 z-999999 flex items-center justify-center p-3 sm:p-4 font-sans ${backdropBgColor} ${
                    isOpen
                         ? "translate-y-0 opacity-100 pointer-events-auto"
                         : "-translate-y-full opacity-0 pointer-events-none"
               } transition-all duration-500 ease-in-out`}
               role="dialog"
               aria-labelledby={`${checkboxId}-title`}
               aria-modal="true"
               aria-hidden={!isOpen}
          >
               <div id={`${checkboxId}-title`} className="sr-only">
                    {authMode === "signup" ? signupTitle : loginTitle}
               </div>

               {/* Modal container */}
               <div
                    className="w-full max-w-[358px] h-[796px] max-h-[calc(100dvh-24px)] md:max-w-[1240px] md:h-[700px] md:max-h-[92vh] rounded-[20px] shadow-2xl relative overflow-hidden flex flex-col md:flex-row text-neutral bg-transparent"
               >
                    {/* Close Button */}
                    <button
                         type="button"
                         onClick={handleClose}
                         aria-label="Close authentication modal"
                         className="absolute top-3 right-3 md:top-5 md:right-5 z-20 w-8 h-8 rounded-full flex items-center justify-center bg-black/40 text-white hover:bg-black/60 md:bg-black/5 md:text-zinc-700 md:hover:bg-black/10 md:hover:text-neutral backdrop-blur-xs cursor-pointer transition-all duration-200"
                    >
                         <X size={16} />
                    </button>

                    {/* LEFT PANEL (PC) / TOP BANNER (MOBILE) - FULL WIDTH & HEIGHT IMAGE */}
                    <div
                         className="w-full h-[176px] md:h-full md:w-[45.16%] lg:w-[560px] relative shrink-0 overflow-hidden"
                    >
                         <picture className="w-full h-full block">
                              <source media="(min-width: 768px)" srcSet={activeDesktopImage} />
                              <img
                                   src={activeMobileImage}
                                   alt={
                                        authMode === "signup"
                                             ? "Weekend UX create account illustration"
                                             : "Weekend UX login illustration"
                                   }
                                   width={358}
                                   height={176}
                                   className="w-full h-full object-cover object-center block"
                              />
                         </picture>
                    </div>

                    {/* RIGHT PANEL (PC) / BOTTOM CONTENT (MOBILE) - FORM */}
                    <div
                         className={`w-full flex-1 min-w-0 min-h-0 ${modalBgColor} flex flex-col px-5 py-6 sm:px-7 sm:py-7 md:px-14 md:py-10 overflow-y-auto`}
                    >
                         <div className="w-full max-w-[380px] md:max-w-[440px] mx-auto md:my-auto">
                              {portalBadge && (
                                   <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-official/20 text-[#1C1C1C] border border-official/40 mb-3">
                                        {portalBadge}
                                   </span>
                              )}
                              {showCoursePurchaseNotice ? (
                                   <div className="space-y-5 text-left">
                                        <div className="flex items-start gap-3.5">
                                             <div className="w-12 h-12 rounded-2xl bg-official/20 border border-official/40 text-[#1C1C1C] flex items-center justify-center shrink-0 shadow-xs">
                                                  <Lock size={22} />
                                             </div>
                                             <div>
                                                  <p className={`font-oswald text-[26px] md:text-[32px] font-bold uppercase tracking-tight leading-tight ${titleColor}`}>
                                                       Course Access Required
                                                  </p>
                                                  <p className="text-xs md:text-sm text-zinc-600 mt-1 leading-relaxed">
                                                       LMS Portal login is only available for students with a purchased &amp; unlocked course.
                                                  </p>
                                             </div>
                                        </div>

                                        {blockedEmailDisplay && (
                                             <div className="bg-amber-50 border border-amber-200/80 text-amber-950 px-3.5 py-2.5 rounded-xl text-xs font-medium leading-relaxed">
                                                  No unlocked paid course found for{" "}
                                                  <span className="font-bold break-all">{blockedEmailDisplay}</span>.
                                             </div>
                                        )}

                                        <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3 shadow-xs">
                                             <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                                                  Contact Weekend UX Team to Unlock Access
                                             </p>

                                             <div className="space-y-2.5">
                                                  <a
                                                       href={supportPhoneHref}
                                                       className="flex items-center gap-3 p-2.5 rounded-lg bg-[#F7F6F2] hover:bg-official/15 transition-colors group"
                                                  >
                                                       <span className="w-9 h-9 rounded-lg bg-official/25 text-[#1C1C1C] flex items-center justify-center shrink-0">
                                                            <Phone size={16} />
                                                       </span>
                                                       <div className="min-w-0">
                                                            <p className="text-[11px] font-semibold text-zinc-500">Call Admissions / Support</p>
                                                            <p className="text-sm font-bold text-[#1C1C1C] group-hover:underline truncate">
                                                                 {supportPhone}
                                                            </p>
                                                       </div>
                                                  </a>

                                                  <a
                                                       href={`mailto:${supportEmail}`}
                                                       className="flex items-center gap-3 p-2.5 rounded-lg bg-[#F7F6F2] hover:bg-official/15 transition-colors group"
                                                  >
                                                       <span className="w-9 h-9 rounded-lg bg-official/25 text-[#1C1C1C] flex items-center justify-center shrink-0">
                                                            <Mail size={16} />
                                                       </span>
                                                       <div className="min-w-0">
                                                            <p className="text-[11px] font-semibold text-zinc-500">Email Weekend UX Team</p>
                                                            <p className="text-sm font-bold text-[#1C1C1C] group-hover:underline truncate">
                                                                 {supportEmail}
                                                            </p>
                                                       </div>
                                                  </a>
                                             </div>
                                        </div>

                                        <div className="space-y-3 pt-1">
                                             <Link
                                                  href="/contact-us"
                                                  onClick={handleClose}
                                                  className="w-full h-[52px] px-6 rounded-lg bg-official text-neutral hover:bg-official/80 font-bold text-sm inline-flex items-center justify-center gap-2 transition-all duration-300 shadow-xs"
                                             >
                                                  <span>Contact Weekend UX Team</span>
                                                  <ArrowRight size={16} />
                                             </Link>

                                             <div className="flex items-center justify-between gap-3 text-xs pt-0.5">
                                                  <Link
                                                       href="/courses"
                                                       onClick={handleClose}
                                                       className="font-semibold text-[#1C1C1C] hover:underline"
                                                  >
                                                       Explore Courses
                                                  </Link>
                                                  <button
                                                       type="button"
                                                       onClick={handleRetryDifferentEmail}
                                                       className="font-semibold text-zinc-500 hover:text-[#1C1C1C] underline cursor-pointer"
                                                  >
                                                       Try another email
                                                  </button>
                                             </div>
                                        </div>
                                   </div>
                              ) : (
                                   <>
                                        <p
                                             className={`font-oswald ${titleTextSize} font-bold mb-4.5 uppercase tracking-tight leading-tight ${titleColor}`}
                                        >
                                             {authMode === "signup" ? signupTitle : loginTitle}
                                        </p>
                                        <p className="hidden md:block text-base font-normal text-zinc-500 mt-1 mb-5 font-sans">
                                             {authMode === "signup" ? signupSubtitle : loginSubtitle}
                                        </p>

                                        <form className="space-y-4" onSubmit={handleSubmit}>
                                   {/* Error Message */}
                                   {error && (
                                        <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-xs text-left font-medium">
                                             {error}
                                        </div>
                                   )}

                                   {/* Success Message */}
                                   {successMessage && (
                                        <div className="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded-lg text-xs text-left font-medium">
                                             {successMessage}
                                        </div>
                                   )}

                                   {/* Signup only: Full Name & Mobile Number */}
                                   {authMode === "signup" && (
                                        <>
                                             <div className="text-left">
                                                  <label className={`block text-[16px] md:text-base font-semibold mb-1.5 ${labelColor}`}>
                                                       Full Name
                                                  </label>
                                                  <div className="relative">
                                                       <input
                                                            type="text"
                                                            name="name"
                                                            value={formData.name}
                                                            onChange={handleChange}
                                                            placeholder="Enter your full name"
                                                            className={`w-full pl-10 md:pl-9 pr-3.5 h-[52px] border ${inputBorderColor} rounded-lg text-[16px] md:text-base outline-none appearance-none placeholder:text-[16px] md:placeholder:text-base placeholder:text-zinc-400 ${inputFocusColor} ${inputBgColor} ${inputTextColor}`}
                                                            required
                                                       />
                                                       <User
                                                            className="absolute top-1/2 -translate-y-1/2 left-3 text-zinc-400"
                                                            size={16}
                                                       />
                                                  </div>
                                             </div>

                                             <div className="text-left">
                                                  <label className={`block text-[16px] md:text-base font-semibold mb-1.5 ${labelColor}`}>
                                                       Mobile Number
                                                  </label>
                                                  <div className="relative">
                                                       <input
                                                            type="tel"
                                                            name="phone"
                                                            value={formData.phone}
                                                            onChange={handleChange}
                                                            placeholder="Enter your mobile number"
                                                            maxLength={10}
                                                            className={`w-full pl-10 md:pl-9 pr-3.5 h-[52px] border ${inputBorderColor} rounded-lg text-[16px] md:text-base outline-none appearance-none placeholder:text-[16px] md:placeholder:text-base placeholder:text-zinc-400 ${inputFocusColor} ${inputBgColor} ${inputTextColor}`}
                                                            required
                                                       />
                                                       <Phone
                                                            className="absolute top-1/2 -translate-y-1/2 left-3 text-zinc-400"
                                                            size={16}
                                                       />
                                                  </div>
                                             </div>
                                        </>
                                   )}

                                   {/* Email Input */}
                                   <div className="text-left">
                                        <label className={`block text-[16px] md:text-base font-semibold mb-1.5 ${labelColor}`}>
                                             Email Address
                                        </label>
                                        <div className="relative">
                                             <input
                                                  type="email"
                                                  name="email"
                                                  value={formData.email}
                                                  onChange={handleChange}
                                                  placeholder="Enter your email address"
                                                  className={`w-full pl-9 pr-3.5 h-[52px] border ${inputBorderColor} rounded-lg text-xs md:text-base outline-none md:placeholder:text-base placeholder:text-zinc-400 ${inputFocusColor} ${inputBgColor} ${inputTextColor}`}
                                                  required
                                             />
                                             <Mail
                                                  className="absolute top-1/2 -translate-y-1/2 left-3 text-zinc-400"
                                                  size={16}
                                             />
                                        </div>
                                   </div>

                                   {/* OTP Input (Rendered below Email once sent) */}
                                   {otpSent && (
                                        <div className="text-left">
                                             <label className={`block text-[16px] md:text-base font-semibold mb-1.5 ${labelColor}`}>
                                                  Verification OTP
                                             </label>
                                             <div className="relative">
                                                  <input
                                                       type="text"
                                                       name="otp"
                                                       value={formData.otp}
                                                       onChange={handleChange}
                                                       placeholder="Enter 6-digit OTP"
                                                       maxLength={6}
                                                       className={`w-full pl-10 md:pl-9 pr-3.5 h-[52px] border ${inputBorderColor} rounded-lg text-[16px] md:text-base outline-none appearance-none placeholder:text-[16px] md:placeholder:text-base placeholder:text-zinc-400 ${inputFocusColor} ${inputBgColor} ${inputTextColor} font-semibold tracking-widest text-center`}
                                                       required
                                                  />
                                                  <KeyRound
                                                       className="absolute top-1/2 -translate-y-1/2 left-3 text-zinc-400"
                                                       size={16}
                                                  />
                                             </div>
                                             {/* Resend OTP */}
                                             <div className="flex justify-end mt-1.5">
                                                  {resendTimer > 0 ? (
                                                       <span className="text-xs text-zinc-500">
                                                            Resend OTP in{" "}
                                                            <span className="font-semibold text-zinc-700">{resendTimer}s</span>
                                                       </span>
                                                  ) : (
                                                       <span
                                                            onClick={!otpSending ? handleSendOTP : undefined}
                                                            className={`text-xs ${toggleLinkColor}`}
                                                       >
                                                            {otpSending ? "Sending..." : "Resend OTP"}
                                                       </span>
                                                  )}
                                             </div>
                                        </div>
                                   )}

                                   {/* Terms checkbox */}
                                   <div className={`flex items-start gap-2.5 pt-0.5 pb-0 md:pb-1 text-left text-[14px] md:text-sm leading-relaxed ${toggleTextColor}`}>
                                        <input
                                             id={checkboxId}
                                             type="checkbox"
                                             name="agreeTerms"
                                             checked={formData.agreeTerms}
                                             onChange={handleChange}
                                             className={`mt-1 md:mt-0.5 w-3.5 h-3.5 shrink-0 rounded ${agreeTermsColor}`}
                                        />
                                        <div className="select-none">
                                             <label htmlFor={checkboxId} className="cursor-pointer">
                                                  You accept our{" "}
                                             </label>
                                             <a
                                                  href="/terms-and-conditions-enrolment"
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="font-semibold text-[#1C1C1C] underline hover:text-zinc-700"
                                             >
                                                  Terms &amp; Condition
                                             </a>
                                             {", "}
                                             <a
                                                  href="/disclaimer"
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="font-semibold text-[#1C1C1C] underline hover:text-zinc-700"
                                             >
                                                  Disclaimer
                                             </a>
                                             {" & "}
                                             <a
                                                  href="/privacy-policy"
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="font-semibold text-[#1C1C1C] underline hover:text-zinc-700"
                                             >
                                                  Privacy Policy
                                             </a>
                                             <label htmlFor={checkboxId} className="cursor-pointer">
                                                  {" "}by entering your contact information.
                                             </label>
                                        </div>
                                   </div>

                                   {/* Submit Button */}
                                   <Button
                                        type="submit"
                                        disabled={loading || otpSending || (otpSent && !formData.otp)}
                                        variant="primary"
                                        size="none"
                                        className={`w-full h-[52px] px-6 rounded-lg max-md:font-oswald text-[19px] md:text-sm font-bold tracking-wide ${submitButtonClass} ${
                                             loading || otpSending || (otpSent && !formData.otp)
                                                  ? "opacity-70 cursor-not-allowed bg-official/50 text-neutral-500"
                                                  : ""
                                        }`}
                                   >
                                        {loading || otpSending ? (
                                             <span className="flex items-center justify-center gap-2">
                                                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                                  <span>{otpSending ? "Sending OTP..." : "Processing..."}</span>
                                             </span>
                                        ) : otpSent ? (
                                             authMode === "signup" ? "Verify & Sign Up" : "Verify & Login"
                                        ) : (
                                             "Get OTP"
                                        )}
                                   </Button>
                              </form>

                                        {/* Toggle Mode */}
                                        {allowSignup && (
                                             <p className={`text-[16px] md:text-base text-center mt-2 md:mt-5 ${toggleTextColor}`}>
                                                  {authMode === "signup" ? "Already have an account?" : "Don't have an account?"}
                                                  {authMode === "login" && (
                                                       <span
                                                            onClick={() => switchMode("signup")}
                                                            className={`${toggleLinkColor} ml-1`}
                                                       >
                                                            Sign up
                                                       </span>
                                                  )}
                                                  {authMode === "signup" && (
                                                       <span
                                                            onClick={() => switchMode("login")}
                                                            className={`${toggleLinkColor} ml-1`}
                                                       >
                                                            Login
                                                       </span>
                                                  )}
                                             </p>
                                        )}
                                   </>
                              )}
                         </div>
                    </div>
               </div>
          </div>
     );
};

export default AuthModal;
