'use client';

import { useEffect, useState } from "react";
import Link from "next/link";

const CookieBanner = () => {
     const [visible, setVisible] = useState(false);

     useEffect(() => {
          if (typeof window === "undefined") return;

          const isBot =
               navigator.webdriver === true ||
               /SearchBot|Googlebot|Chrome-Lighthouse|Lighthouse|PageSpeed|PTST|HeadlessChrome/i.test(navigator.userAgent);
          if (isBot) return;

          const consent = localStorage.getItem("cookie-consent");

          if (!consent) {
               const timer = setTimeout(() => {
                    setVisible(true);
               }, 1500);

               return () => clearTimeout(timer);
          }
     }, []);

     const acceptCookies = () => {
          localStorage.setItem("cookie-consent", "accepted");
          setVisible(false);
     };

     const declineCookies = () => {
          localStorage.setItem("cookie-consent", "declined");
          setVisible(false);
     };

     if (!visible) return null;

     return (
          <div
               className="fixed bottom-0 left-0 w-full border-t border-zinc-200 bg-white/98 backdrop-blur-md shadow-[0_-6px_30px_rgba(0,0,0,0.14)] font-Barlow animate-in fade-in slide-in-from-bottom-5 duration-300"
               style={{ zIndex: 10000 }}
               role="dialog"
               aria-live="polite"
               aria-label="Cookie Consent Banner"
          >
               <div className="mx-auto flex flex-row max-md:flex-col items-center justify-between gap-4 md:gap-8 max-w-7xl px-4 sm:px-6 md:px-1 py-4 md:py-5 min-h-16 md:min-h-20">
                    
                    {/* Text Section */}
                    <div className="flex items-center gap-3 text-center md:text-left flex-1">
                         <p className="text-xs sm:text-sm md:text-[15px] lg:text-[18px] text-neutral font-medium leading-relaxed md:leading-normal">
                              We use cookies to personalize content, enhance browsing experience, and analyze traffic. Read our{" "}
                              <Link
                                   href="/privacy-policy"
                                   className="text-neutral font-bold underline underline-offset-2 hover:text-official transition-colors"
                              >
                                   Privacy Policy
                              </Link>
                              .
                         </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-4 sm:gap-6 md:gap-8 shrink-0 max-md:w-full w-auto max-md:justify-center justify-end">
                         <button
                              type="button"
                              onClick={declineCookies}
                              className="flex-1 md:flex-none h-10 sm:h-11 md:h-12 px-6 sm:px-8 rounded-xl border border-zinc-300 text-zinc-700 hover:bg-zinc-100 font-bold text-xs sm:text-sm md:text-base transition-all duration-200 cursor-pointer"
                         >
                              Decline
                         </button>

                         <button
                              type="button"
                              onClick={acceptCookies}
                              className="flex-1 md:flex-none h-10 sm:h-11 md:h-12 px-7 sm:px-9 rounded-xl bg-official text-neutral hover:bg-official/90 font-bold text-xs sm:text-sm md:text-base transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md"
                         >
                              Accept
                         </button>
                    </div>

               </div>
          </div>
     );
};

export default CookieBanner;
