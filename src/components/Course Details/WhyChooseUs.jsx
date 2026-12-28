"use client";

import React from "react";
import {
     GraduationCap,
     BadgeDollarSign,
     UserCog,
     Zap,
     Layers,
     CalendarCheck,
     Award,
     ShieldCheck,
     HeartHandshake,
} from "lucide-react";
import SmartReactIcon from "@/components/ui/SmartReactIcon";

const LUCIDE_ICON_MAP = {
     graduationCap: GraduationCap,
     badgeDollarSign: BadgeDollarSign,
     userCog: UserCog,
     zap: Zap,
     layers: Layers,
     calendarCheck: CalendarCheck,
     award: Award,
     shieldCheck: ShieldCheck,
     heartHandshake: HeartHandshake,
};

const STATIC_STATS = [
     {
          icon: "FaUsers",
          title: "Small Batches",
          description: "Just 8\u201310 Students Per Batch",
     },
     {
          icon: "FaLaptop",
          title: "Live Remote Learning",
          description: "Interactive Online Classes from Anywhere",
     },
     {
          icon: "FaSackDollar",
          title: "75\u201390% Course Discounts",
          description: "Premium Design Education at Affordable Fees",
     },
     {
          icon: "FaHandshake",
          title: "Lifetime Mentorship & Guidance",
          description: "Continuous Career Support Beyond Course Completion",
     },
     {
          icon: "FaTrophy",
          title: "IIT/IIM-Level Learning, Affordable Fees",
          description: "High-Quality Learning Without the Premium Price Tag",
     },
     {
          icon: "FaEarthAmericas",
          title: "Real International Client Projects",
          description: "Work on Real-World Projects, Not Just Assumption-Based Capstones",
     },
];

function getBentoConfig(index, total) {
     if (total === 6) {
          const configs = [
               {
                    span: "md:col-span-7",
                    variant: "dark-wide",
                    cardClass: "bg-[#1B1B1B] text-white shadow-[0_16px_36px_rgba(0,0,0,0.34),0_4px_12px_rgba(0,0,0,0.2)] hover:shadow-[0_22px_44px_rgba(0,0,0,0.42),0_8px_18px_rgba(0,0,0,0.24)]",
                    iconWrapClass: "h-11 w-11 md:h-13 md:w-13 rounded-xl bg-[#F7D10A] text-[#1B1B1B] shadow-[0_6px_16px_rgba(0,0,0,0.28)]",
                    titleClass: "text-[19px] md:text-[23px] text-white",
                    descClass: "text-white/75 text-[14px] md:text-[15px]",
                    numClass: "text-3xl md:text-[52px] text-white/30",
                    hasGlow: true,
               },
               {
                    span: "md:col-span-5",
                    variant: "stacked",
                    cardClass: "bg-white text-[#1B1B1B] shadow-[0_14px_32px_rgba(0,0,0,0.2),0_4px_10px_rgba(0,0,0,0.1)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.26),0_8px_16px_rgba(0,0,0,0.14)]",
                    iconWrapClass: "h-11 w-11 rounded-xl bg-[#F7D10A] text-[#1B1B1B] shadow-[0_4px_12px_rgba(0,0,0,0.14)]",
                    titleClass: "text-[19px] md:text-[20px] text-[#1B1B1B]",
                    descClass: "text-[#1B1B1B]/70 text-[14px]",
                    numClass: "text-3xl text-[#1B1B1B]/35",
               },
               {
                    span: "md:col-span-4",
                    variant: "stacked",
                    cardClass: "bg-white/30 backdrop-blur-md text-[#1B1B1B] shadow-[0_14px_32px_rgba(0,0,0,0.2),0_4px_10px_rgba(0,0,0,0.1)] hover:bg-white/40 hover:shadow-[0_20px_40px_rgba(0,0,0,0.26),0_8px_16px_rgba(0,0,0,0.14)]",
                    iconWrapClass: "h-11 w-11 rounded-xl md:rounded-full bg-[#1B1B1B] text-[#F7D10A] shadow-[0_6px_14px_rgba(0,0,0,0.22)]",
                    titleClass: "text-[19px] md:text-[20px] text-[#1B1B1B]",
                    descClass: "text-[#1B1B1B]/80 text-[14px]",
                    numClass: "text-3xl text-[#1B1B1B]/45",
               },
               {
                    span: "md:col-span-4",
                    variant: "stacked",
                    cardClass: "bg-[#1B1B1B] text-white shadow-[0_16px_36px_rgba(0,0,0,0.34),0_4px_12px_rgba(0,0,0,0.2)] hover:shadow-[0_22px_44px_rgba(0,0,0,0.42),0_8px_18px_rgba(0,0,0,0.24)]",
                    iconWrapClass: "h-11 w-11 rounded-xl bg-[#F7D10A]/15 text-[#F7D10A] border border-[#F7D10A]/30 shadow-[0_4px_12px_rgba(0,0,0,0.24)]",
                    titleClass: "text-[19px] md:text-[20px] text-white",
                    descClass: "text-white/75 text-[14px]",
                    numClass: "text-3xl text-white/30",
               },
               {
                    span: "md:col-span-4",
                    variant: "stacked",
                    cardClass: "bg-white text-[#1B1B1B] shadow-[0_14px_32px_rgba(0,0,0,0.2),0_4px_10px_rgba(0,0,0,0.1)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.26),0_8px_16px_rgba(0,0,0,0.14)]",
                    iconWrapClass: "h-11 w-11 rounded-xl bg-[#1B1B1B] text-[#F7D10A] shadow-[0_6px_14px_rgba(0,0,0,0.2)]",
                    titleClass: "text-[19px] md:text-[20px] text-[#1B1B1B]",
                    descClass: "text-[#1B1B1B]/70 text-[14px]",
                    numClass: "text-3xl text-[#1B1B1B]/35",
               },
               {
                    span: "md:col-span-12",
                    variant: "spotlight",
                    cardClass: "bg-white text-[#1B1B1B] shadow-[0_14px_32px_rgba(0,0,0,0.2),0_4px_10px_rgba(0,0,0,0.1)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.26),0_8px_16px_rgba(0,0,0,0.14)]",
                    iconWrapClass: "h-11 w-11 md:h-12 md:w-12 rounded-xl bg-[#F7D10A] text-[#1B1B1B] shadow-[0_4px_12px_rgba(0,0,0,0.14)]",
                    titleClass: "text-[19px] md:text-[22px] text-[#1B1B1B]",
                    descClass: "text-[#1B1B1B]/75 text-[14px] md:text-[15px]",
                    numClass: "text-3xl md:text-[44px] text-[#1B1B1B]/35",
               },
          ];
          return configs[index];
     }

     const isDark = index % 3 === 0;
     return {
          span: total % 2 === 1 && index === total - 1 ? "md:col-span-12" : "md:col-span-6",
          variant: "stacked",
          cardClass: isDark
               ? "bg-[#1B1B1B] text-white shadow-[0_16px_36px_rgba(0,0,0,0.34),0_4px_12px_rgba(0,0,0,0.2)]"
               : "bg-white text-[#1B1B1B] shadow-[0_14px_32px_rgba(0,0,0,0.2),0_4px_10px_rgba(0,0,0,0.1)]",
          iconWrapClass: isDark ? "h-11 w-11 rounded-xl bg-[#F7D10A] text-[#1B1B1B]" : "h-11 w-11 rounded-xl bg-[#1B1B1B] text-[#F7D10A]",
          titleClass: isDark ? "text-[19px] md:text-[20px] text-white" : "text-[19px] md:text-[20px] text-[#1B1B1B]",
          descClass: isDark ? "text-white/75 text-[14px]" : "text-[#1B1B1B]/75 text-[14px]",
          numClass: isDark ? "text-3xl text-white/30" : "text-3xl text-[#1B1B1B]/35",
     };
}

function renderTitleWithHighlight(rawTitle) {
     const words = (rawTitle || "Why Choose Us?").trim().split(/\s+/).filter(Boolean);
     if (words.length === 0) return null;
     if (words.length === 1) return words[0];
     if (words.length === 2) {
          return (
               <>
                    {words[0]}{" "}
                    <span className="italic text-white font-semibold">{words[1]}</span>
               </>
          );
     }
     const midIndex = Math.floor(words.length / 2);
     return (
          <>
               {words.slice(0, midIndex).join(" ")}{" "}
               <span className="italic text-white font-semibold">{words[midIndex]}</span>{" "}
               {words.slice(midIndex + 1).join(" ")}
          </>
     );
}

function renderCardIcon(iconName, fallbackIcon) {
     const raw = (iconName || "").trim();
     if (raw && LUCIDE_ICON_MAP[raw]) {
          const IconComponent = LUCIDE_ICON_MAP[raw];
          return <IconComponent className="w-5 h-5 stroke-[2.2]" aria-hidden="true" />;
     }
     if (raw) {
          return <SmartReactIcon iconName={raw} size={20} />;
     }
     return <SmartReactIcon iconName={fallbackIcon || "FaAward"} size={20} />;
}

export default function WhyChooseUs({
     data,
     bgImage = "/images/weekend-ux-details-bg.webp",
     overlayColor = "bg-[#F4B400]/40",
}) {
     const whyData = data?.whyChooseUs || {};
     const sectionTitle = (whyData.title && whyData.title.trim()) ? whyData.title.trim() : "Why Choose Us?";
     const rawSubtitle = (whyData.subtitle && whyData.subtitle.trim()) ? whyData.subtitle.trim() : "";
     const sectionSubtitle = /sap courses/i.test(rawSubtitle) ? "" : rawSubtitle;

     const rawItems = Array.isArray(whyData.items)
          ? whyData.items.filter((it) => it && ((it.title && it.title.trim()) || (it.description && it.description.trim())))
          : [];

     const stats = rawItems.length > 0
          ? rawItems.map((item, idx) => {
               const fallback = STATIC_STATS[idx] || STATIC_STATS[0];
               return {
                    iconName: (item.iconName || item.icon || "").trim(),
                    fallbackIcon: fallback.icon,
                    title: (item.title && item.title.trim()) ? item.title.trim() : fallback.title,
                    description: (item.description && item.description.trim()) ? item.description.trim() : fallback.description,
               };
          })
          : STATIC_STATS.map((item) => ({
               iconName: item.icon,
               fallbackIcon: item.icon,
               title: item.title,
               description: item.description,
          }));

     return (
          <section className="relative overflow-x-clip button-neutral">
               {/* Background */}
               <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                         backgroundImage: `url('${bgImage}')`,
                    }}
               />

               {/* Overlay */}
               <div className={`absolute inset-0 ${overlayColor}`} />
               {/* Subtle Black & White Gradient Layer */}
               <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-linear-to-br from-black/15 via-transparent to-white/25"
               />

               <div className="relative z-10 mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
                    {/* Top Heading Row */}
                    <div className="mb-7 md:mb-9 flex flex-wrap items-end justify-between gap-4">
                         <div className="text-left">
                              <h2 className="font-Oswald h2-section-title text-[#1B1B1B] text-left">
                                   {renderTitleWithHighlight(sectionTitle)}
                              </h2>
                              {sectionSubtitle && (
                                   <p className="mt-2 font-Barlow text-[15px] md:text-[16px] font-medium text-[#1B1B1B]/80 max-w-2xl text-left">
                                        {sectionSubtitle}
                                   </p>
                              )}
                         </div>
                         <div className="hidden sm:flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.2em] text-[#1B1B1B]/85 select-none">
                              <span className="h-[2px] w-8 bg-[#1B1B1B]/60" aria-hidden="true" />
                              <span>01 — {String(stats.length).padStart(2, "0")}</span>
                         </div>
                    </div>

                    {/* Asymmetric Architectural Bento Grid */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                         {stats.map((item, index) => {
                              const cfg = getBentoConfig(index, stats.length);
                              const indexLabel = String(index + 1).padStart(2, "0");

                              return (
                                   <div
                                        key={index}
                                        className={`group relative overflow-hidden rounded-2xl transition-all duration-300 min-h-[168px] md:min-h-0 ${cfg.span} ${cfg.cardClass} ${
                                             cfg.variant === "spotlight" ? "p-5 md:px-6 md:py-5" : "p-5 md:p-6"
                                        }`}
                                   >
                                        {cfg.hasGlow && (
                                             <span
                                                  aria-hidden="true"
                                                  className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#F7D10A]/15 blur-2xl"
                                             />
                                        )}

                                        <div
                                             className={`relative z-10 grid h-full grid-cols-[auto_1fr_auto] grid-rows-[auto_auto_1fr] items-start ${
                                                  cfg.variant === "dark-wide"
                                                       ? "md:grid-cols-[auto_1fr_auto] md:grid-rows-[auto_auto] md:items-center md:gap-x-5"
                                                       : cfg.variant === "spotlight"
                                                            ? "md:grid-cols-[auto_auto_1fr_auto] md:grid-rows-1 md:items-center md:gap-x-5"
                                                            : ""
                                             }`}
                                        >
                                             <div
                                                  className={`col-start-1 row-start-1 inline-flex shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105 ${cfg.iconWrapClass} ${
                                                       cfg.variant === "dark-wide" ? "md:row-span-2" : ""
                                                  }`}
                                             >
                                                  {renderCardIcon(item.iconName, item.fallbackIcon)}
                                             </div>

                                             <span
                                                  aria-hidden="true"
                                                  className={`col-start-3 row-start-1 justify-self-end shrink-0 font-Oswald font-bold leading-none select-none ${cfg.numClass} ${
                                                       cfg.variant === "dark-wide"
                                                            ? "md:row-span-2 md:self-center"
                                                            : cfg.variant === "spotlight"
                                                                 ? "md:col-start-4 md:self-center"
                                                                 : ""
                                                  }`}
                                             >
                                                  {indexLabel}
                                             </span>

                                             <p
                                                  className={`col-span-3 row-start-2 mt-3 font-Oswald font-medium leading-snug text-left ${cfg.titleClass} ${
                                                       cfg.variant === "dark-wide"
                                                            ? "md:col-span-1 md:col-start-2 md:row-start-1 md:mt-0"
                                                            : cfg.variant === "spotlight"
                                                                 ? "md:col-span-1 md:col-start-2 md:row-start-1 md:mt-0"
                                                                 : ""
                                                  }`}
                                             >
                                                  {item.title}
                                             </p>

                                             <p
                                                  className={`col-span-3 row-start-3 mt-1.5 font-Barlow leading-relaxed text-left ${cfg.descClass} ${
                                                       cfg.variant === "dark-wide"
                                                            ? "md:col-span-1 md:col-start-2 md:row-start-2 md:mt-1"
                                                            : cfg.variant === "spotlight"
                                                                 ? "md:col-span-1 md:col-start-3 md:row-start-1 md:mt-0 md:text-right"
                                                                 : ""
                                                  }`}
                                             >
                                                  {item.description}
                                             </p>
                                        </div>
                                   </div>
                              );
                         })}
                    </div>
               </div>
          </section>
     );
}

