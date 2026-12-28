"use client";

import OptimizedImage from "@/components/ui/OptimizedImage";
import Link from "next/link";
import { HiArrowNarrowRight } from "react-icons/hi";

export default function LocationHero({
     data,
     heroTitle,
     bgColor = "bg-[#0B0B0D]"
}) {
     const hero0 = data?.hero?.[0] || {};

     const badge = (data?.badge?.trim() || hero0?.badge?.trim() || "✓");

     // Derive clean city from slug or title
     const slug = hero0?.slug || data?.slug || "";
     const rawTitle = hero0?.title || data?.title || "";

     let city = "";
     if (slug.includes("-in-")) {
          city = slug.split("-in-").pop().replace(/-/g, " ");
     } else if (/\bin\b/i.test(rawTitle)) {
          city = rawTitle.split(/\bin\b/i).pop().trim();
     } else {
          city = slug.replace(/^ui-ux-(?:design-)?course-(?:training-)?(?:in-)?/, "").replace(/-/g, " ");
     }
     city = city.replace(/[^a-zA-Z\s]/g, "").trim().toUpperCase() || "DELHI";

     let rawSubheading = data?.category || data?.subheading || hero0?.subheading || "";
     if (rawSubheading.includes("COURSE IN UI UX COURSE IN")) {
          rawSubheading = `COURSE IN ${city}`;
     }
     const category = (rawSubheading.trim() || `COURSE IN ${city}`).toUpperCase();

     // Determine title text
     const fullTitle = (heroTitle || hero0?.heading || hero0?.title || data?.title || `UI UX DESIGN COURSE IN ${city}`).trim();

     // Intelligently parse startheading and midheading:
     let defaultStart = "";
     let defaultMid = "";

     if (hero0?.startheading?.trim() || hero0?.midheading?.trim() || data?.startheading?.trim() || data?.midheading?.trim() || data?.heroStartHeading?.trim() || data?.heroMidHeading?.trim()) {
          defaultStart = hero0?.startheading?.trim() || data?.startheading?.trim() || data?.heroStartHeading?.trim() || "";
          defaultMid = hero0?.midheading?.trim() || data?.midheading?.trim() || data?.heroMidHeading?.trim() || "";
          if (defaultMid.includes("COURSE IN UI UX COURSE IN")) {
               defaultMid = `COURSE IN ${city}`;
          }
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
          } else if (words.length <= 5) {
               // 4 or 5 words: First 2 words on line 1, remaining on line 2
               defaultStart = words.slice(0, 2).join(" ");
               defaultMid = words.slice(2).join(" ");
          } else {
               // 6+ words: e.g. "UI UX DESIGN COURSE IN DELHI" -> "UI UX DESIGN" (Line 1) + "COURSE IN DELHI" (Line 2)
               defaultStart = words.slice(0, 3).join(" ");
               defaultMid = words.slice(3).join(" ");
          }
     }

     const startheading = defaultStart.toUpperCase();
     const midheading = defaultMid.toUpperCase();

     const rawOverview = hero0?.seodescription || hero0?.description || data?.overview || data?.description || data?.seodescription || `Go from zero to job-ready with live, mentor-led UI/UX training in ${city ? city.replace(/\b\w/g, c => c.toUpperCase()) : "your city"}. Real projects, real tools, and 100% placement assistance.`;
     const cleanOverview = rawOverview.replace(/<[^>]*>?/gm, "").trim();

     const buttonText = (hero0?.buttonName?.trim() || hero0?.buttonText?.trim() || data?.buttonText?.trim() || data?.buttonName?.trim() || "ENROLL NOW").toUpperCase();
     const buttonLink = hero0?.buttonLink?.trim() || data?.buttonLink?.trim() || "";

     const image = (hero0?.heroImage?.trim() || hero0?.image?.trim() || data?.heroImage?.trim() || data?.image?.imageurl?.trim()) || "/images/location-details-hero-graphic.png";

     const handleEnrollClick = () => {
          if (typeof window !== "undefined") {
               window.dispatchEvent(new CustomEvent("openLeadModal"));
          }
     };

     return (
          <section
               id="location-hero"
               data-navbar-light="true"
               className={`relative overflow-hidden text-white select-none ${bgColor} min-h-145 lg:min-h-160 flex items-center`}
          >
               <div className="relative w-full custom-width mx-auto px-4 sm:px-10 lg:px-16 pt-46 pb-12 lg:pt-48 lg:pb-16">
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
                                   className="font-Barlow font-normal text-base sm:text-lg md:text-[19px] text-[#C9CAD0] leading-relaxed max-w-xl mb-8"
                              >
                                   {cleanOverview}
                              </p>

                              {/* CTA Button: Barlow 20px Bold #0B0B0D on #F7D10A */}
                              <div className="flex items-center gap-4">
                                   {buttonLink && !buttonLink.startsWith("#") ? (
                                        <Link
                                             href={buttonLink}
                                             style={{ fontFamily: "'Barlow', sans-serif" }}
                                             className="w-full sm:w-auto md:w-69.75 h-14 px-8 flex items-center justify-center gap-3 rounded-lg bg-official hover:bg-[#FFE033] text-[#0B0B0D] font-Barlow font-bold text-base md:text-[18px] tracking-wide uppercase transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-official/15 cursor-pointer"
                                        >
                                             <span>{buttonText}</span>
                                             <HiArrowNarrowRight className="w-6 h-6" />
                                        </Link>
                                   ) : (
                                        <button
                                             type="button"
                                             onClick={handleEnrollClick}
                                             style={{ fontFamily: "'Barlow', sans-serif" }}
                                             className="w-full sm:w-auto md:w-75.75 h-14 px-8 flex items-center justify-center gap-3 rounded-lg bg-official hover:bg-[#FFE033] text-[#0B0B0D] font-Barlow font-bold text-base md:text-[18px] tracking-wide uppercase transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-official/15 cursor-pointer"
                                        >
                                             <span>{buttonText}</span>
                                             <HiArrowNarrowRight className="w-6 h-6" />
                                        </button>
                                   )}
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
                                        objectFit="contain"
                                        crop="fit"
                                        className="w-full h-auto max-h-85 md:max-h-95 lg:max-h-105 object-contain object-center drop-shadow-2xl transition-transform duration-700 ease-out"
                                        priority={true}
                                        fetchPriority="high"
                                        fallbackSrc="/images/location-details-hero-graphic.png"
                                   />
                              </div>
                         </div>
                    </div>
               </div>
          </section>
     );
}
