"use client";

import { useState } from "react";
import Link from "next/link";
import { FiCheck, FiChevronDown, FiDownload } from "react-icons/fi";

export default function LocationCurriculumSection({ curriculum }) {
     const [openIndex, setOpenIndex] = useState(0);

     if (!curriculum) {
          return null;
     }

     const modules = Array.isArray(curriculum.modules)
          ? curriculum.modules.filter((m) => m && ((m.title && m.title.trim()) || (m.subtitle && m.subtitle.trim())))
          : [];
     const stats = Array.isArray(curriculum.stats)
          ? curriculum.stats.filter((s) => s && ((s.value && s.value.trim()) || (s.label && s.label.trim())))
          : [];

     if (modules.length === 0 && !curriculum.heading?.trim()) {
          return null;
     }

     const heading = (curriculum.heading && curriculum.heading.trim()) ? curriculum.heading.trim() : "";
     const description = (curriculum.description && curriculum.description.trim()) ? curriculum.description.trim() : "";
     const headingSplitIndex = heading.lastIndexOf(" ");

     const buttonText = (curriculum.buttonText && curriculum.buttonText.trim())
          ? curriculum.buttonText.trim()
          : "Download full syllabus";
     const buttonHref = curriculum.buttonLink && curriculum.buttonLink.trim() && curriculum.buttonLink.trim() !== "#"
          ? curriculum.buttonLink.trim()
          : "";

     const handleSyllabusClick = () => {
          if (typeof window !== "undefined") {
               window.dispatchEvent(new CustomEvent("openLeadModal", {
                    detail: { source: "Location Curriculum Syllabus" },
               }));
          }
     };

     const btnClassName =
          "mt-6 md:mt-7 w-full sm:w-auto inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-[6px] bg-official hover:bg-official/80 font-Barlow text-xs md:text-sm font-bold uppercase text-neutral transition-all duration-300 cursor-pointer whitespace-nowrap";

     return (
          <section
               aria-label={heading || "Course Curriculum"}
               className="w-full bg-white py-12 md:py-18 px-4 sm:px-6 lg:px-10 font-Barlow overflow-x-clip"
          >
               <div className="max-w-300 mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] xl:grid-cols-[420px_1fr] gap-8 lg:gap-12 items-start">
                         {/* Left Column: Heading, Para, Stats, Syllabus CTA */}
                         <div className="text-left lg:sticky lg:top-32">
                              {heading && (
                                   <h2 className="font-Oswald h2-section-title text-neutral font-medium text-left">
                                        {headingSplitIndex > 0 ? (
                                             <>
                                                  {heading.slice(0, headingSplitIndex)}{" "}
                                                  <span className="italic text-official font-semibold">
                                                       {heading.slice(headingSplitIndex + 1)}
                                                  </span>
                                             </>
                                        ) : (
                                             heading
                                        )}
                                   </h2>
                              )}

                              {description && (
                                   <p className="mt-4 md:mt-5 text-left font-Barlow para font-medium text-neutral/80">
                                        {description}
                                   </p>
                              )}

                              {stats.length > 0 && (
                                   <div className="mt-6 grid grid-cols-3 gap-4 sm:gap-6 max-w-sm">
                                        {stats.map((st, idx) => (
                                             <div key={`${st.label}-${idx}`} className="text-left">
                                                  <div className="font-Oswald text-[24px] sm:text-[28px] font-bold text-[#1C1C1C] leading-none">
                                                       {st.value}
                                                  </div>
                                                  {st.label && (
                                                       <div className="mt-1.5 font-Barlow text-[12px] sm:text-[13px] font-medium text-[#1C1C1C]/65 leading-tight">
                                                            {st.label}
                                                       </div>
                                                  )}
                                             </div>
                                        ))}
                                   </div>
                              )}

                              {buttonHref ? (
                                   /^https?:\/\//i.test(buttonHref) ? (
                                        <a
                                             href={buttonHref}
                                             target="_blank"
                                             rel="noopener noreferrer"
                                             className={btnClassName}
                                        >
                                             <FiDownload className="w-4 h-4 shrink-0" aria-hidden="true" />
                                             <span>{buttonText}</span>
                                        </a>
                                   ) : (
                                        <Link href={buttonHref} prefetch={false} className={btnClassName}>
                                             <FiDownload className="w-4 h-4 shrink-0" aria-hidden="true" />
                                             <span>{buttonText}</span>
                                        </Link>
                                   )
                              ) : (
                                   <button type="button" onClick={handleSyllabusClick} className={btnClassName}>
                                        <FiDownload className="w-4 h-4 shrink-0" aria-hidden="true" />
                                        <span>{buttonText}</span>
                                   </button>
                              )}
                         </div>

                         {/* Right Column: Accordion Curriculum Modules */}
                         <div className="space-y-3">
                              {modules.map((mod, idx) => {
                                   const isOpen = openIndex === idx;
                                   const topics = Array.isArray(mod.topics) ? mod.topics.filter(Boolean) : [];

                                   return (
                                        <div
                                             key={`${mod.title}-${idx}`}
                                             className={`rounded-2xl transition-all duration-300 ${
                                                  isOpen
                                                       ? "bg-[#FAF8F2]/85 shadow-[0_12px_32px_rgba(11,11,13,0.10)]"
                                                       : "bg-white shadow-[0_4px_18px_rgba(11,11,13,0.06)] hover:shadow-[0_8px_24px_rgba(11,11,13,0.09)]"
                                             }`}
                                        >
                                             <button
                                                  type="button"
                                                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                                                  aria-expanded={isOpen}
                                                  className="normal-case w-full px-4 py-4 sm:px-5 sm:py-4.5 flex items-center justify-between gap-3 sm:gap-4 text-left cursor-pointer"
                                             >
                                                  <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                                                       <span
                                                            className={`h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-[8px] font-Barlow text-sm font-bold flex items-center justify-center transition-colors duration-300 ${
                                                                 isOpen
                                                                      ? "bg-[#1C1C1C] text-[#F7D10A]"
                                                                      : "bg-[#F5F3EC] text-[#1C1C1C]/75"
                                                            }`}
                                                       >
                                                            {idx + 1}
                                                       </span>
                                                       <div className="min-w-0">
                                                            <p className="font-Barlow text-[15px] sm:text-[16px] font-bold text-[#1C1C1C] leading-snug">
                                                                 {mod.title}
                                                            </p>
                                                            {mod.subtitle && (
                                                                 <p className="mt-0.5 font-Barlow text-[12px] sm:text-[13px] font-medium text-[#1C1C1C]/60 leading-snug">
                                                                      {mod.subtitle}
                                                                 </p>
                                                            )}
                                                       </div>
                                                  </div>

                                                  <FiChevronDown
                                                       className={`w-5 h-5 shrink-0 transition-transform duration-300 ease-out ${
                                                            isOpen ? "rotate-180 text-[#1C1C1C]" : "text-[#1C1C1C]/50"
                                                       }`}
                                                       aria-hidden="true"
                                                  />
                                             </button>

                                             {topics.length > 0 && (
                                                  <div
                                                       className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                                                            isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                                                       }`}
                                                  >
                                                       <div className="overflow-hidden">
                                                            <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0.5">
                                                                 <div className="sm:pl-[52px]">
                                                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 pt-3 border-t border-[#1C1C1C]/8">
                                                                           {topics.map((topic, tIdx) => (
                                                                                <div
                                                                                     key={`${topic}-${tIdx}`}
                                                                                     className="flex items-start gap-2.5 font-Barlow text-[13px] sm:text-[14px] font-medium text-[#1C1C1C]/80 leading-snug text-left"
                                                                                >
                                                                                     <FiCheck
                                                                                          className="w-4 h-4 text-[#1C1C1C] shrink-0 mt-0.5"
                                                                                          aria-hidden="true"
                                                                                     />
                                                                                     <span>{topic}</span>
                                                                                </div>
                                                                           ))}
                                                                      </div>
                                                                 </div>
                                                            </div>
                                                       </div>
                                                  </div>
                                             )}
                                        </div>
                                   );
                              })}
                         </div>
                    </div>
               </div>
          </section>
     );
}
