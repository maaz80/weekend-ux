"use client";

import OptimizedImage from "@/components/ui/OptimizedImage";
import Link from "next/link";
import { HiArrowNarrowRight } from "react-icons/hi";

export default function CourseHero({
     data,
     heroTitle,
     bgColor = "bg-[#0B0B0D]"
}) {
     const badge = data?.badge?.trim() ? data.badge.trim() : "✓";
     const category = (data?.category?.trim() || "UI UX DESIGN").toUpperCase();

     // Determine title text
     const fullTitle = (heroTitle || data?.title || "FIGMA PROFESSIONAL TRAINING").trim();

     // Intelligently parse startheading and midheading:
     // e.g. "FIGMA PROFESSIONAL TRAINING" -> start: "FIGMA", mid: "PROFESSIONAL TRAINING"
     // e.g. "Web Development Course" -> start: "WEB", mid: "DEVELOPMENT COURSE"
     // e.g. "UI UX Design with Agentic AI" -> start: "UI UX DESIGN", mid: "WITH AGENTIC AI"
     let defaultStart = "";
     let defaultMid = "";

     if (data?.heroStartHeading?.trim() || data?.heroMidHeading?.trim()) {
          defaultStart = data?.heroStartHeading?.trim() || "";
          defaultMid = data?.heroMidHeading?.trim() || "";
     } else if (fullTitle.includes("\n")) {
          const lines = fullTitle.split("\n").map(s => s.trim()).filter(Boolean);
          defaultStart = lines[0] || "";
          defaultMid = lines.slice(1).join(" ") || "";
     } else {
          const words = fullTitle.split(/\s+/).filter(Boolean);
          if (words.length === 1) {
               defaultStart = words[0];
               defaultMid = "";
          } else if (words.length <= 3) {
               // 2 or 3 words: First word on line 1, remaining words on line 2 (e.g. "FIGMA" + "PROFESSIONAL TRAINING")
               defaultStart = words[0];
               defaultMid = words.slice(1).join(" ");
          } else {
               // 4+ words: First 2 words on line 1, remaining on line 2 (e.g. "UI UX DESIGN" + "WITH AGENTIC AI")
               defaultStart = words.slice(0, 2).join(" ");
               defaultMid = words.slice(2).join(" ");
          }
     }

     const startheading = defaultStart.toUpperCase();
     const midheading = defaultMid.toUpperCase();

     const rawOverview = data?.overview || data?.description || data?.seodescription || "Master UI/UX design in Figma, from basics to advanced, with live projects and expert mentors.";
     const cleanOverview = rawOverview.replace(/<[^>]*>?/gm, "").trim();

     const buttonText = (data?.buttonText?.trim() || "ENROLL NOW").toUpperCase();
     const image = (data?.heroImage?.trim() || data?.image?.trim()) || "/images/course-details-hero-graphic.png";

     const handleEnrollClick = () => {
          if (typeof window !== "undefined") {
               window.dispatchEvent(new CustomEvent("openLeadModal"));
          }
     };

     return (
          <section
               id="course-details-hero"
               data-navbar-light="true"
               className={`relative overflow-hidden text-white select-none ${bgColor} min-h-145 lg:min-h-160 flex items-center`}
          >
               <div className="relative w-full custom-width mx-auto px-4 sm:px-10 lg:px-16 pt-46 pb-12 lg:pt-48 lg:pb-16">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 lg:gap-12 items-center">
                         {/* Left Column: Text & Content */}
                         <div className="lg:col-span-6 xl:col-span-7 flex flex-col justify-center">
                              {/* Circle Badge + Subheading (Category) */}
                              <div className="flex items-center gap-3 mb-5">
                                   <span
                                        style={{ fontFamily: "'Barlow', sans-serif" }}
                                        className="w-6 md:w-8 h-6 md:h-8 rounded-full bg-official text-[#0B0B0D] font-Barlow font-bold text-xs sm:text-sm flex items-center justify-center uppercase tracking-tight shrink-0 shadow-sm"
                                   >
                                        {badge}
                                   </span>
                                   <span
                                        style={{ fontFamily: "'Barlow', sans-serif" }}
                                        className="font-Barlow text-[13px] md:text-[17px] font-medium text-white tracking-[0.14em] uppercase"
                                   >
                                        {category}
                                   </span>
                              </div>

                              {/* Heading: Oswald 76px Bold */}
                              <h1
                                   style={{ fontFamily: "'Oswald', serif" }}
                                   className="font-Oswald font-bold text-[34px] sm:text-[38px] lg:text-[54px] leading-[1.03] tracking-tight uppercase"
                              >
                                   {startheading && (
                                        <span style={{ fontFamily: "'Oswald', serif" }} className="block text-white">
                                             {startheading}
                                        </span>
                                   )}
                                   {startheading && midheading ? " " : null}
                                   {midheading && (
                                        <span style={{ fontFamily: "'Oswald', serif" }} className="block text-official">
                                             {midheading}
                                        </span>
                                   )}
                              </h1>

                              {/* Yellow Accent Bar */}
                              <div className="w-14 h-1 bg-official rounded-full mt-4 mb-5" />

                              {/* Paragraph Description: Barlow 20px Regular #C9CAD0 */}
                              <p
                                   style={{ fontFamily: "'Barlow', sans-serif" }}
                                   className="font-Barlow font-normal text-base sm:text-lg md:text-[19px] text-[#C9CAD0] leading-relaxed max-w-xl mb-5 md:mb-8"
                              >
                                   {cleanOverview}
                              </p>

                              {/* CTA Button: Barlow 20px Bold #0B0B0D on #F7D10A */}
                              <div className="flex items-center gap-4">
                                   <button
                                        type="button"
                                        onClick={handleEnrollClick}
                                        style={{ fontFamily: "'Barlow', sans-serif" }}
                                        className="w-full sm:w-auto md:w-59.75 h-14 px-8 flex items-center justify-center gap-3 rounded-lg bg-official hover:bg-[#FFE033] text-[#0B0B0D] font-Barlow font-bold text-base md:text-[18px] tracking-wide uppercase transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-official/15 cursor-pointer"
                                   >
                                        <span>{buttonText}</span>
                                        <HiArrowNarrowRight className="w-6 h-6" />
                                   </button>
                              </div>
                         </div>

                         {/* Right Column: Slide Image / Illustration */}
                         <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center w-full">
                              <div className="relative w-full max-w-140 flex items-center justify-center p-2 sm:p-0">
                                   <OptimizedImage
                                        src={image}
                                        alt={`${startheading} ${midheading}`}
                                        width={700}
                                        height={500}
                                        sizes="(max-width: 640px) 340px, (max-width: 1024px) 540px, 550px"
                                        objectFit="contain"
                                        crop="fit"
                                        className="w-full h-auto max-h-60 sm:max-h-72 md:max-h-95 lg:max-h-105 object-contain object-center drop-shadow-2xl transition-transform duration-700 ease-out"
                                        priority={true}
                                        fetchPriority="high"
                                        fallbackSrc="/images/course-details-hero-graphic.png"
                                   />
                              </div>
                         </div>
                    </div>
               </div>
          </section>
     );
}
