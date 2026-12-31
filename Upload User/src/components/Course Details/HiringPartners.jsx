"use client";

import React from "react";

export default function HiringPartners({ data }) {
     const hiringData = data?.hiringPartners || {};
     const title = hiringData.title || "Our Hiring Partners";
     const subtitle = hiringData.subtitle || "Trusted by top companies across India";

     // Default partner logos (purely images)
     const partnerLogos = [
          { image: "/images/LOGO/abc-consultants.svg" },
          { image: "/images/LOGO/adecco.svg" },
          { image: "/images/LOGO/figma.svg" },
          { image: "/images/LOGO/google.svg" },
          { image: "/images/LOGO/hcltech.svg" },
          { image: "/images/LOGO/majesco.svg" },
          { image: "/images/LOGO/manpowergroup.svg" },
          { image: "/images/LOGO/michael-page.svg" },
          { image: "/images/LOGO/microsoft.svg" },
          { image: "/images/LOGO/randstad.svg" },
          { image: "/images/LOGO/saviynt.svg" },
          { image: "/images/LOGO/teamlease.svg" },
          { image: "/images/LOGO/varite.svg" }
     ];

     // Extract partner items and filter only items with valid image URLs
     const validItems = (Array.isArray(hiringData.items) && hiringData.items.length > 0)
          ? hiringData.items.filter(item => item && item.image && String(item.image).trim() !== "")
          : [];

     const displayItems = validItems.length > 0 ? validItems : partnerLogos;

     // Split items into 2 rows for double-marquee effect matching image-9.png
     const row1 = displayItems.slice(0, Math.ceil(displayItems.length / 2));
     const row2 = displayItems.slice(Math.ceil(displayItems.length / 2));

     const targetLength = 12;
     const repeatCount1 = Math.max(2, Math.ceil(targetLength / (row1.length || 1)));
     const repeatCount2 = Math.max(2, Math.ceil(targetLength / (row2.length || 1)));

     const ticker1 = Array(repeatCount1).fill(row1).flat();
     const ticker2 = Array(repeatCount2).fill(row2.length ? row2 : row1).flat();

     return (
          <section className="button-neutral w-full bg-yellow-100 py-7 sm:py-18 md:py-24 font-Barlow relative z-1 overflow-hidden">
               <style jsx>{`
                    @keyframes marquee-left {
                         0% { transform: translateX(0%); }
                         100% { transform: translateX(-50%); }
                    }
                    @keyframes marquee-right {
                         0% { transform: translateX(-50%); }
                         100% { transform: translateX(0%); }
                    }
                    .animate-marquee-left {
                         animation: marquee-left 28s linear infinite;
                    }
                    .animate-marquee-right {
                         animation: marquee-right 28s linear infinite;
                    }
                    .animate-marquee-left:hover,
                    .animate-marquee-right:hover {
                         animation-play-state: paused;
                    }
               `}</style>

               <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left md:text-center">
                    
                    {/* Header Section */}
                    <div className="space-y-2 max-w-2xl mx-auto mb-10 md:mb-14">
                         <h2 className="font-Oswald h2-section-title text-neutral">
                              Our Hiring <span className="text-[#f36600] font-semibold italic">Partners</span>
                         </h2>
                         <p className="font-Barlow para">
                              {subtitle}
                         </p>
                    </div>

                    {/* Marquee Container with Left and Right Fade Masks */}
                    <div className="relative w-full overflow-hidden py-2 sm:py-3">
                         
                         {/* Left Fade Overlay */}
                         <div className="pointer-events-none absolute inset-y-0 left-0 h-full w-12 sm:w-28 bg-linear-to-r from-yellow-100 to-transparent z-10" />
                         
                         {/* Right Fade Overlay */}
                         <div className="pointer-events-none absolute inset-y-0 right-0 h-full w-12 sm:w-28 bg-linear-to-l from-yellow-100 to-transparent z-10" />

                         <div className="space-y-3 sm:space-y-4">
                              {/* ROW 1 (Scroll Left) */}
                              <div className="flex w-max gap-3 sm:gap-5 animate-marquee-left">
                                   {ticker1.map((partner, idx) => (
                                        <div
                                             key={`r1-${idx}`}
                                             className="w-28 sm:w-44 h-12 sm:h-16 bg-white rounded-xl sm:rounded-2xl shadow-xs border border-zinc-200/80 px-3.5 py-2.5 sm:px-5 sm:py-3 flex items-center justify-center shrink-0 overflow-hidden hover:shadow-md hover:border-blue-300 transition-all duration-300 group cursor-pointer"
                                        >
                                             <img
                                                  src={partner.image}
                                                  alt="Hiring Partner Logo"
                                                  width={136}
                                                  height={28}
                                                  className="w-full h-full max-h-4.5 sm:max-h-7 object-contain transition-transform duration-300 group-hover:scale-105"
                                             />
                                        </div>
                                   ))}
                              </div>

                              {/* ROW 2 (Scroll Right) */}
                              <div className="flex w-max gap-3 sm:gap-5 animate-marquee-right">
                                   {ticker2.map((partner, idx) => (
                                        <div
                                             key={`r2-${idx}`}
                                             className="w-28 sm:w-44 h-12 sm:h-16 bg-white rounded-xl sm:rounded-2xl shadow-xs border border-zinc-200/80 px-3.5 py-2.5 sm:px-5 sm:py-3 flex items-center justify-center shrink-0 overflow-hidden hover:shadow-md hover:border-blue-300 transition-all duration-300 group cursor-pointer"
                                        >
                                             <img
                                                  src={partner.image}
                                                  alt="Hiring Partner Logo"
                                                  width={136}
                                                  height={28}
                                                  className="w-full h-full max-h-4.5 sm:max-h-7 object-contain transition-transform duration-300 group-hover:scale-105"
                                             />
                                        </div>
                                   ))}
                              </div>
                         </div>

                    </div>

               </div>
          </section>
     );
}
