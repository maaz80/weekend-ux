"use client";

import OptimizedImage from "@/components/ui/OptimizedImage";
import { HiArrowNarrowRight } from "react-icons/hi";

export default function BlogHero({
     data,
     heroTitle,
     bgColor = "bg-[#0B0B0D]"
}) {
     const badge = data?.badge?.trim() ? data.badge.trim() : "✓";
     const category = (data?.category?.trim() || "UI UX DESIGN").toUpperCase();

     // Determine title text
     const fullTitle = (heroTitle || data?.title || "EXPLORE OUR BLOGS").trim();

     // Intelligently parse startheading and midheading matching CourseHero:
     // e.g. "WHAT IS THE DIFFERENCE BETWEEN UI AND UX" -> start: "WHAT IS", mid: "THE DIFFERENCE BETWEEN UI AND UX"
     // e.g. "10 USABILITY HEURISTICS" -> start: "10", mid: "USABILITY HEURISTICS"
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
               // 2 or 3 words: First word on line 1, remaining words on line 2
               defaultStart = words[0];
               defaultMid = words.slice(1).join(" ");
          } else {
               // 4+ words: First 2 words on line 1, remaining on line 2
               defaultStart = words.slice(0, 2).join(" ");
               defaultMid = words.slice(2).join(" ");
          }
     }

     const startheading = defaultStart.toUpperCase();
     const midheading = defaultMid.toUpperCase();

     const rawOverview = data?.overview || data?.seodescription || data?.description ||
          (data?.content?.[0]?.data ? data.content[0].data.slice(0, 180) + "..." : "") ||
          "Read the latest design guides, industry insights, and creative methodologies from the Weekend UX team.";
     const cleanOverview = rawOverview.replace(/<[^>]*>?/gm, "").trim();

     const buttonText = (data?.buttonText?.trim() || "READ ARTICLE").toUpperCase();
     const image = (data?.heroImage?.trim() || data?.image?.trim()) || "/images/blogs-hero-graphic.png";

     const handleActionClick = () => {
          if (typeof window !== "undefined") {
               const targetEl = document.getElementById("blog-details-content");
               if (targetEl) {
                    const yOffset = -90;
                    const y = targetEl.getBoundingClientRect().top + window.pageYOffset + yOffset;
                    window.scrollTo({ top: y, behavior: "smooth" });
               } else {
                    window.scrollTo({ top: window.innerHeight * 0.8, behavior: "smooth" });
               }
          }
     };

     return (
          <section
               id="blog-details-hero"
               data-navbar-light="true"
               className={`relative overflow-hidden text-white select-none ${bgColor} min-h-145 md:min-h-170 md:h-170 flex items-center pt-34 md:pt-46`}
          >
               <div className="relative w-full custom-width mx-auto py-12 md:pt-0">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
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
                                   className="font-Oswald font-bold text-[38px] lg:text-[54px] leading-[1.03] tracking-tight uppercase"
                              >
                                   {startheading && (
                                        <span style={{ fontFamily: "'Oswald', serif" }} className="block text-white">
                                             {startheading}
                                        </span>
                                   )}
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
                                   className="font-Barlow font-normal text-base sm:text-lg md:text-[19px] text-[#C9CAD0] leading-relaxed max-w-xl mb-8"
                              >
                                   {cleanOverview}
                              </p>

                              {/* CTA Button: Barlow 20px Bold #0B0B0D on #F7D10A */}
                              <div className="flex items-center gap-4">
                                   <button
                                        type="button"
                                        onClick={handleActionClick}
                                        style={{ fontFamily: "'Barlow', sans-serif" }}
                                        className="w-full sm:w-auto md:w-59.75 h-14 px-8 flex items-center justify-center gap-3 rounded-lg bg-official hover:bg-[#FFE033] text-[#0B0B0D] font-Barlow font-bold text-base md:text-[18px] tracking-wide uppercase transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-official/15 cursor-pointer"
                                   >
                                        <span>{buttonText}</span>
                                        <HiArrowNarrowRight className="w-6 h-6" />
                                   </button>
                              </div>
                         </div>

                         {/* Right Column: Graphic / Illustration */}
                         <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center w-full">
                              <div className="relative w-full max-w-140 flex items-center justify-center p-2 sm:p-0">
                                   <OptimizedImage
                                        src={image}
                                        alt={`${startheading} ${midheading}`}
                                        width={700}
                                        height={500}
                                        objectFit="contain"
                                        crop="fit"
                                        className="w-full h-auto max-h-85 md:max-h-95 lg:max-h-105 object-contain object-center drop-shadow-2xl transition-transform duration-700 ease-out"
                                        priority={true}
                                        fetchPriority="high"
                                        fallbackSrc="/images/blogs-hero-graphic.png"
                                   />
                              </div>
                         </div>
                    </div>
               </div>
          </section>
     );
}
