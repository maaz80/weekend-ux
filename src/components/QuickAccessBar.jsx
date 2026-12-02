'use client'
import React from "react";
import { FiPhoneCall, FiPhone, FiMessageSquare } from "react-icons/fi";
import { useHomeData } from "@/context/HomeDataContext";
import { gtag_report_conversion } from "@/utils/googleAds";

const QuickAccessBar = ({
     barBackground = "fixed bottom-0 left-0 w-full border-t border-zinc-200 bg-white/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.08)]",
     linkClass = "flex w-full items-center justify-center gap-2 text-[14px] md:text-sm font-medium text-neutral transition hover:bg-zinc-50",
     iconColor = "text-base shrink-0",
     liveChatActive = "bg-neutral text-official",
     liveChatInactive = "bg-official text-neutral hover:bg-official/80",
}) => {
     const { isChatbotOpen, setIsChatbotOpen, footerGlobalData } = useHomeData();
     const settings = footerGlobalData?.quickAccessBar || {};
     const isBarEnabled = settings.enabled !== false;
     const showCall = settings.showCall !== false;
     const showLiveChat = settings.showLiveChat !== false;
     const phoneNumber = settings.phoneNumber?.trim() || "919599272764";
     const callDesktopLabel = settings.callDesktopLabel?.trim() || "Call us at +91 95992 72764";
     const callMobileLabel = settings.callMobileLabel?.trim() || "Call Now";
     const liveChatLabel = settings.liveChatLabel?.trim() || "Live Chat";

     if (!isBarEnabled || (!showCall && !showLiveChat)) return null;

     return (
          <div className={barBackground} style={{ zIndex: 9999 }}>
               <div className={`mx-auto grid h-14 max-w-md ${showCall && showLiveChat ? "grid-cols-2" : "grid-cols-1"} items-center gap-3 px-3 md:gap-5`}>

                    {/* Request Callback */}
                    {/* <a
                         href="https://wa.me/919311500424?text=Hi! I would like to request a callback."
                         target="_blank"
                         rel="noopener noreferrer"
                         className={linkClass}
                         onClick={() => gtag_report_conversion()}
                    >
                         <FiPhoneCall className={iconColor} />
                         <span className="hidden sm:inline">
                              Request Callback
                         </span>
                         <span className="sm:hidden">
                              Callback
                         </span>
                     </a> */}

                    {/* Call */}
                    {showCall && (
                         <a
                              href={`tel:${phoneNumber.replace(/\D/g, "")}`}
                              className={linkClass}
                              onClick={() => gtag_report_conversion()}
                         >
                              <FiPhone className={iconColor} />
                              <span className="hidden md:inline text-[16px]">{callDesktopLabel}</span>
                              <span className="md:hidden">{callMobileLabel}</span>
                         </a>
                    )}

                    {/* Live Chat */}
                    {showLiveChat && (
                         <button
                              type="button"
                              onClick={() => setIsChatbotOpen(!isChatbotOpen)}
                              aria-expanded={isChatbotOpen}
                              className={`flex h-12 w-full items-center justify-center gap-2 rounded-md text-[14px] font-bold text-neutral transition cursor-pointer select-none md:text-sm ${isChatbotOpen ? liveChatActive : liveChatInactive}`}
                         >
                              <span>{liveChatLabel}</span>
                              <FiMessageSquare className="text-base shrink-0" />
                         </button>
                    )}

               </div>
          </div>
     );
};

export default QuickAccessBar;
