"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FaLinkedinIn } from "react-icons/fa6";

function getInitials(name = "") {
     return name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part.charAt(0).toUpperCase())
          .join("");
}

function AvatarCircle({ src, name, sizeClass = "h-11 w-11 sm:h-12 sm:w-12" }) {
     if (src) {
          return (
               <img
                    src={src}
                    alt={name || "Author photo"}
                    className={`${sizeClass} rounded-full object-cover object-top shrink-0 bg-[#FAF8F2] ring-2 ring-[#F7D10A]/75`}
               />
          );
     }
     return (
          <div
               aria-hidden="true"
               className={`${sizeClass} rounded-full shrink-0 bg-[#1C1C1C] text-[#F7D10A] ring-2 ring-[#F7D10A]/75 flex items-center justify-center font-bold text-sm select-none`}
          >
               {getInitials(name) || "UX"}
          </div>
     );
}

function EditorialPersonItem({ label, person }) {
     const [isOpen, setIsOpen] = useState(false);
     const containerRef = useRef(null);
     const closeTimerRef = useRef(null);
     const popoverId = useId();

     const clearCloseTimer = () => {
          if (closeTimerRef.current) {
               clearTimeout(closeTimerRef.current);
               closeTimerRef.current = null;
          }
     };

     const openNow = () => {
          clearCloseTimer();
          setIsOpen(true);
     };

     const scheduleClose = () => {
          clearCloseTimer();
          closeTimerRef.current = setTimeout(() => {
               setIsOpen(false);
          }, 120);
     };

     useEffect(() => {
          if (!isOpen) return;

          const handleOutside = (event) => {
               if (containerRef.current && !containerRef.current.contains(event.target)) {
                    setIsOpen(false);
               }
          };

          const handleKeyDown = (event) => {
               if (event.key === "Escape") {
                    setIsOpen(false);
               }
          };

          document.addEventListener("pointerdown", handleOutside);
          document.addEventListener("keydown", handleKeyDown);
          return () => {
               document.removeEventListener("pointerdown", handleOutside);
               document.removeEventListener("keydown", handleKeyDown);
          };
     }, [isOpen]);

     useEffect(() => {
          return () => clearCloseTimer();
     }, []);

     if (!person?.name) return null;

     const hasDetails = Boolean(person.bio || person.linkedinUrl || person.designation);

     return (
          <div
               ref={containerRef}
               className="relative"
               onMouseEnter={openNow}
               onMouseLeave={scheduleClose}
               onFocus={openNow}
               onBlur={(e) => {
                    if (!containerRef.current?.contains(e.relatedTarget)) {
                         setIsOpen(false);
                    }
               }}
          >
               <button
                    type="button"
                    aria-expanded={hasDetails ? isOpen : undefined}
                    aria-controls={hasDetails ? popoverId : undefined}
                    onClick={() => {
                         clearCloseTimer();
                         setIsOpen((prev) => !prev);
                    }}
                    className="group normal-case flex items-center gap-3.5 text-left rounded-xl p-1.5 -m-1.5 cursor-pointer transition-colors hover:bg-[#FAF8F2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7D10A]"
               >
                    <AvatarCircle src={person.avatar} name={person.name} />
                    <div className="min-w-0">
                         <span className="block text-[11px] font-medium text-[#1C1C1C]/55 leading-tight">
                              {label}
                         </span>
                         <span className="block text-[15px] font-bold text-[#1C1C1C] leading-snug group-hover:underline decoration-[#F7D10A] decoration-2 underline-offset-4">
                              {person.name}
                         </span>
                         {person.designation && (
                              <span className="block text-xs text-[#1C1C1C]/65 leading-snug mt-0.5">
                                   {person.designation}
                              </span>
                         )}
                    </div>
               </button>

               {hasDetails && (
                    <div
                         id={popoverId}
                         role="region"
                         aria-label={`${person.name} editorial bio`}
                         className={`absolute left-0 top-full mt-3 z-30 w-[min(calc(100vw-2rem),390px)] rounded-2xl bg-white p-5 sm:p-6 shadow-[0_18px_48px_rgba(11,11,13,0.16)] transition-all duration-200 origin-top-left ${
                              isOpen
                                   ? "opacity-100 translate-y-0 pointer-events-auto visible"
                                   : "opacity-0 -translate-y-1.5 pointer-events-none invisible"
                         }`}
                    >
                         <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3.5 min-w-0">
                                   <AvatarCircle
                                        src={person.avatar}
                                        name={person.name}
                                        sizeClass="h-14 w-14"
                                   />
                                   <div className="min-w-0">
                                        <p className="text-base font-bold text-[#1C1C1C] leading-snug">
                                             {person.name}
                                        </p>
                                        {person.designation && (
                                             <p className="text-xs sm:text-[13px] text-[#1C1C1C]/65 leading-snug mt-0.5">
                                                  {person.designation}
                                             </p>
                                        )}
                                   </div>
                              </div>

                              {person.linkedinUrl && (
                                   <a
                                        href={person.linkedinUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`${person.name} on LinkedIn`}
                                        className="normal-case shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#1C1C1C] text-[#F7D10A] hover:bg-official hover:text-[#1C1C1C] transition-colors shadow-xs"
                                   >
                                        <FaLinkedinIn className="text-sm" />
                                   </a>
                              )}
                         </div>

                         {person.bio && (
                              <p className="mt-3.5 text-[13px] sm:text-sm leading-relaxed text-[#1C1C1C]/75">
                                   {person.bio}
                              </p>
                         )}
                    </div>
               )}
          </div>
     );
}

export default function LocationEditorialSection({ editorial }) {
     if (!editorial) return null;

     const hasWritten = Boolean(editorial.writtenBy?.name);
     const hasReviewed = Boolean(editorial.reviewedBy?.name);

     if (!hasWritten && !hasReviewed) return null;

     return (
          <section
               aria-label="Article Credits"
               className="bg-white py-8 md:py-10 px-4 sm:px-6 lg:px-10 border-t border-[#1C1C1C]/8 relative z-1001 font-Barlow"
          >
               <div className="max-w-300 mx-auto">
                    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-5 sm:gap-8">
                         {hasWritten && (
                              <EditorialPersonItem
                                   label="Written by"
                                   person={editorial.writtenBy}
                              />
                         )}

                         {hasWritten && hasReviewed && (
                              <span
                                   aria-hidden="true"
                                   className="hidden sm:block h-10 w-px bg-[#1C1C1C]/12 shrink-0"
                              />
                         )}

                         {hasReviewed && (
                              <EditorialPersonItem
                                   label="Reviewed by"
                                   person={editorial.reviewedBy}
                              />
                         )}
                    </div>
               </div>
          </section>
     );
}
