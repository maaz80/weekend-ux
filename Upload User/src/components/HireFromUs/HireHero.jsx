"use client";

import OptimizedImage from "@/components/ui/OptimizedImage";
import Link from "next/link";
import { HiArrowNarrowRight } from "react-icons/hi";

export default function HireHero({
     data,
     bgColor = "bg-[#0B0B0D]"
}) {
     const badge = data?.badge?.trim() ? data.badge.trim() : "✓";
     const subheading = (data?.subheading?.trim() || data?.eyebrow?.trim()) || "HIRE FROM US";

     // Parse headings with fallbacks
     let defaultStart = "HIRE JOB-READY";
     let defaultMid = "DESIGNERS AT ZERO COST";
     let defaultEnd = "";

     if (data?.startheading?.trim() || data?.midheading?.trim()) {
          defaultStart = data?.startheading?.trim() || "";
          defaultMid = data?.midheading?.trim() || "";
          defaultEnd = data?.endheading?.trim() || "";
     } else if (data?.heading?.trim()) {
          const lines = data.heading.split("\n").map(s => s.trim()).filter(Boolean);
          if (lines.length >= 2) {
               defaultStart = lines[0];
               defaultMid = lines.slice(1).join(" ");
          } else {
               const words = data.heading.split(" ");
               if (words.length > 2) {
                    defaultStart = words.slice(0, 2).join(" ");
                    defaultMid = words.slice(2).join(" ");
               } else {
                    defaultStart = data.heading;
                    defaultMid = "";
               }
          }
     }

     const startheading = defaultStart;
     const midheading = defaultMid;
     const endheading = defaultEnd;

     const description = (data?.description?.trim() || data?.intro?.trim())
          ? (data?.description?.trim() || data?.intro?.trim())
          : "Curated, portfolio-ready candidates trained on real projects. Tell us the role and we'll shortlist for you.";

     const buttonText = (data?.buttonText?.trim() || data?.buttonName?.trim()) || "START YOUR JOURNEY";
     const buttonLink = data?.buttonLink?.trim() ? data.buttonLink.trim() : "/contact-us";
     const image = (data?.image?.trim() || data?.backgroundImage?.trim() || data?.bgImage?.trim()) || "/images/hire-from-us-hero-graphic.png";

     return (
          <section
               id="hire-hero"
               data-navbar-light="true"
               className={`relative overflow-hidden text-white select-none ${bgColor} min-h-145 md:min-h-140 md:h-120 flex items-center pt-24 md:pt-36`}
          >
               <div className="relative w-full custom-width mx-auto py-12 md:pt-0">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                         {/* Left Column: Text & Content */}
                         <div className="lg:col-span-6 xl:col-span-7 flex flex-col justify-center">
                              {/* Circle Badge + Subheading */}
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
                                        {subheading}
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
                                   {endheading && (
                                        <span style={{ fontFamily: "'Oswald', serif" }} className="block text-white">
                                             {endheading}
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
                                   {description}
                              </p>

                              {/* Button: Barlow 20px Bold #0B0B0D on #F7D10A */}
                              <div>
                                   <Link
                                        href={buttonLink}
                                        style={{ fontFamily: "'Barlow', sans-serif" }}
                                        className="w-full md:w-69.75 h-14 flex items-center justify-center gap-3 rounded-lg bg-official hover:bg-[#FFE033] text-[#0B0B0D] font-Barlow font-bold text-base md:text-[18px] tracking-wide uppercase transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-official/15"
                                   >
                                        <span>{buttonText}</span>
                                        <HiArrowNarrowRight className="w-6 h-6" />
                                   </Link>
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
                                        className="w-full h-auto max-h-[340px] md:max-h-[380px] lg:max-h-[420px] object-contain object-center drop-shadow-2xl transition-transform duration-700 ease-out"
                                        priority={true}
                                        fetchPriority="high"
                                        fallbackSrc="/images/hire-from-us-hero-graphic.png"
                                   />
                              </div>
                         </div>
                    </div>
               </div>
          </section>
     );
}
