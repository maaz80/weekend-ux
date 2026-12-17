"use client";

import SmartReactIcon from "@/components/ui/SmartReactIcon";

const DEFAULT_HIGHLIGHTS = [
     {
          icon: "FaWandMagicSparkles",
          label: "Future-Ready Skills",
          value: "Gen AI & Agentic AI",
     },
     {
          icon: "FaCalendarDays",
          label: "Program Duration",
          value: "5 Months",
     },
     {
          icon: "FaBookOpen",
          label: "Learning Format",
          value: "Live, Online, Interactive",
     },
];

export default function LocationHighlightsStrip({ data }) {
     const rawHighlights = Array.isArray(data?.highlights) ? data.highlights : [];
     const validHighlights = rawHighlights.filter(
          (item) => item && ((item.label && item.label.trim()) || (item.value && item.value.trim()))
     );
     const items = validHighlights.length > 0 ? validHighlights : DEFAULT_HIGHLIGHTS;

     const gridColsClass =
          items.length === 1
               ? "md:grid-cols-1"
               : items.length === 2
                    ? "md:grid-cols-2"
                    : items.length === 4
                         ? "md:grid-cols-4"
                         : "md:grid-cols-3";

     return (
          <section
               aria-label="Program highlights"
               className="relative z-20 w-full"
          >
               {/* Top half continues the dark Hero background; bottom half sits over the next section */}
               <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-[#0B0B0D]"
               />

               <div className="relative custom-width mx-auto max-md:px-2.5">
                    <div className="rounded-2xl bg-white/90 backdrop-blur-xl shadow-[0_18px_42px_rgba(11,11,13,0.18)] px-5 py-2 md:px-8 md:py-5">
                         <div
                              className={`grid grid-cols-1 ${gridColsClass} items-stretch divide-y md:divide-y-0 md:divide-x divide-[#1C1C1C]/15`}
                         >
                              {items.map((item, idx) => (
                                   <div
                                        key={`${item.label}-${idx}`}
                                        className="flex items-center gap-4 py-3.5 md:py-1 md:px-7 first:md:pl-0 last:md:pr-0"
                                   >
                                        {item.icon && (
                                             <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1C1C1C] text-[#F7D10A] shadow-xs">
                                                  <SmartReactIcon iconName={item.icon} size={20} />
                                             </div>
                                        )}
                                        <div className="min-w-0 text-left">
                                             {item.label && (
                                                  <span className="block font-Barlow text-[12px] md:text-[13px] font-medium text-[#1C1C1C]/65 leading-tight">
                                                       {item.label}
                                                  </span>
                                             )}
                                             {item.value && (
                                                  <p className="font-Barlow text-[16px] md:text-[18px] font-bold text-[#1C1C1C] leading-snug mt-0.5">
                                                       {item.value}
                                                  </p>
                                             )}
                                        </div>
                                   </div>
                              ))}
                         </div>
                    </div>
               </div>
          </section>
     );
}
