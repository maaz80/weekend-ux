"use client";

import Link from "next/link";
import SmartReactIcon from "@/components/ui/SmartReactIcon";

export default function LocationKeyDetailsSection({ keyDetails }) {
     if (!keyDetails) {
          return null;
     }

     const topItems = Array.isArray(keyDetails.topItems)
          ? keyDetails.topItems.filter((it) => it && ((it.label && it.label.trim()) || (it.value && it.value.trim())))
          : [];
     const metaItems = Array.isArray(keyDetails.metaItems)
          ? keyDetails.metaItems.filter((it) => it && ((it.label && it.label.trim()) || (it.value && it.value.trim())))
          : [];

     const hasCtaRow = Boolean(
          keyDetails.ctaTitle?.trim() ||
          keyDetails.ctaSubtitle?.trim() ||
          keyDetails.ctaButtonText?.trim() ||
          keyDetails.phoneButtonText?.trim()
     );

     if (topItems.length === 0 && metaItems.length === 0 && !hasCtaRow) {
          return null;
     }

     const heading = (keyDetails.heading && keyDetails.heading.trim()) ? keyDetails.heading.trim() : "";
     const description = (keyDetails.description && keyDetails.description.trim()) ? keyDetails.description.trim() : "";
     const headingSplitIndex = heading.lastIndexOf(" ");

     const ctaHref = keyDetails.ctaButtonLink && keyDetails.ctaButtonLink.trim() && keyDetails.ctaButtonLink.trim() !== "#"
          ? keyDetails.ctaButtonLink.trim()
          : "";
     const phoneClean = (keyDetails.phoneNumber || keyDetails.phoneButtonText || "").replace(/[^\d+]/g, "");

     const handleDemoClick = () => {
          if (typeof window !== "undefined") {
               window.dispatchEvent(new CustomEvent("openLeadModal"));
          }
     };

     const desktopGridCols =
          topItems.length === 1
               ? "lg:grid-cols-1"
               : topItems.length === 2
                    ? "lg:grid-cols-2"
                    : topItems.length === 3
                         ? "lg:grid-cols-3"
                         : "lg:grid-cols-4";

     const mobileLastRowCount = topItems.length % 2 === 0 ? 2 : 1;

     const primaryBtnClass =
          "inline-flex items-center justify-center h-12 px-6 rounded-[6px] bg-official hover:bg-official/80 font-Barlow text-xs md:text-sm font-bold uppercase text-neutral transition-all duration-300 cursor-pointer whitespace-nowrap";
     const secondaryBtnClass =
          "inline-flex items-center justify-center h-12 px-6 rounded-[6px] border border-[#1C1C1C]/25 bg-white hover:bg-[#FAF8F2] hover:border-[#1C1C1C] font-Barlow text-xs md:text-sm font-bold uppercase text-neutral transition-all duration-300 whitespace-nowrap";

     return (
          <section
               aria-label={heading || "Course Key Details"}
               className="w-full bg-[#FAF8F2] py-12 md:py-18 px-4 sm:px-6 lg:px-10 border-y border-[#E8E2D0]/80 font-Barlow"
          >
               <div className="max-w-300 mx-auto">
                    {/* Heading + Para (same style as other sections, left-aligned, no pill) */}
                    {(heading || description) && (
                         <div className="mb-8 md:mb-10 text-left">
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
                                   <p className="mt-4 md:mt-5 max-w-205 text-left font-Barlow para font-medium text-neutral/80">
                                        {description}
                                   </p>
                              )}
                         </div>
                    )}

                    {/* Main Structured Details Card */}
                    <div className="w-full bg-white rounded-[20px] border border-[#1C1C1C]/10 shadow-[0_14px_40px_rgba(11,11,13,0.06)] overflow-hidden">
                         {/* Row 1: Top Columns (Duration, Fees, Mode, Timings) */}
                         {topItems.length > 0 && (
                              <div className={`grid grid-cols-2 ${desktopGridCols}`}>
                                   {topItems.map((item, idx) => {
                                        const hasBottomBorderMobile = idx < topItems.length - mobileLastRowCount;
                                        const hasRightBorderMobile = idx % 2 === 0 && idx !== topItems.length - 1;
                                        const isLastDesktop = idx === topItems.length - 1;

                                        return (
                                             <div
                                                  key={`${item.label}-${idx}`}
                                                  className={`p-5 sm:p-6 md:p-7 text-left border-[#1C1C1C]/10 ${
                                                       hasBottomBorderMobile ? "border-b lg:border-b-0" : ""
                                                  } ${hasRightBorderMobile ? "border-r" : ""} ${
                                                       !isLastDesktop ? "lg:border-r" : "lg:border-r-0"
                                                  }`}
                                             >
                                                  <div className="flex items-center gap-2 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.08em] text-[#1C1C1C]/60">
                                                       {item.icon && (
                                                            <SmartReactIcon
                                                                 iconName={item.icon}
                                                                 size={15}
                                                                 className="text-[#1C1C1C]/75 shrink-0"
                                                            />
                                                       )}
                                                       <span className="truncate">{item.label}</span>
                                                  </div>

                                                  {item.value && (
                                                       <p className="mt-2.5 font-Barlow text-[20px] sm:text-[24px] font-bold text-[#1C1C1C] leading-tight">
                                                            {item.value}
                                                       </p>
                                                  )}

                                                  {item.subtext && (
                                                       <p className="mt-1.5 font-Barlow text-[13px] sm:text-[14px] font-medium text-[#1C1C1C]/60 leading-snug">
                                                            {item.subtext}
                                                       </p>
                                                  )}
                                             </div>
                                        );
                                   })}
                              </div>
                         )}

                         {/* Row 2: Middle Meta Strip */}
                         {metaItems.length > 0 && (
                              <div className="bg-[#FAF8F2] border-y border-[#1C1C1C]/10 px-5 sm:px-7 py-4">
                                   <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-x-8 sm:gap-y-2.5 text-left">
                                        {metaItems.map((meta, idx) => (
                                             <div
                                                  key={`${meta.label}-${idx}`}
                                                  className="inline-flex items-center gap-2 font-Barlow text-[13px] sm:text-[14px] text-[#1C1C1C]/70"
                                             >
                                                  {meta.icon && (
                                                       <SmartReactIcon
                                                            iconName={meta.icon}
                                                            size={16}
                                                            className="text-[#1C1C1C]/75 shrink-0"
                                                       />
                                                  )}
                                                  <span>
                                                       {meta.label}{meta.label && meta.value ? " " : ""}
                                                       {meta.value && <strong className="font-bold text-[#1C1C1C]">{meta.value}</strong>}
                                                  </span>
                                             </div>
                                        ))}
                                   </div>
                              </div>
                         )}

                         {/* Row 3: Bottom Action Bar */}
                         {hasCtaRow && (
                              <div className="bg-white px-5 sm:px-7 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 sm:gap-5">
                                   {(keyDetails.ctaTitle || keyDetails.ctaSubtitle) && (
                                        <div className="text-left">
                                             {keyDetails.ctaTitle && (
                                                  <p className="font-Barlow text-[16px] sm:text-[17px] font-bold text-[#1C1C1C] leading-snug">
                                                       {keyDetails.ctaTitle}
                                                  </p>
                                             )}
                                             {keyDetails.ctaSubtitle && (
                                                  <p className="mt-0.5 font-Barlow text-[13px] sm:text-[14px] font-medium text-[#1C1C1C]/65">
                                                       {keyDetails.ctaSubtitle}
                                                  </p>
                                             )}
                                        </div>
                                   )}

                                   <div className="grid grid-cols-1 sm:flex sm:items-center gap-3 shrink-0">
                                        {keyDetails.ctaButtonText && (
                                             ctaHref ? (
                                                  /^https?:\/\//i.test(ctaHref) ? (
                                                       <a
                                                            href={ctaHref}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className={primaryBtnClass}
                                                       >
                                                            {keyDetails.ctaButtonText}
                                                       </a>
                                                  ) : (
                                                       <Link href={ctaHref} prefetch={false} className={primaryBtnClass}>
                                                            {keyDetails.ctaButtonText}
                                                       </Link>
                                                  )
                                             ) : (
                                                  <button
                                                       type="button"
                                                       onClick={handleDemoClick}
                                                       className={primaryBtnClass}
                                                  >
                                                       {keyDetails.ctaButtonText}
                                                  </button>
                                             )
                                        )}

                                        {keyDetails.phoneButtonText && (
                                             <a
                                                  href={phoneClean ? `tel:${phoneClean}` : "#"}
                                                  className={secondaryBtnClass}
                                             >
                                                  {keyDetails.phoneButtonText}
                                             </a>
                                        )}
                                   </div>
                              </div>
                         )}
                    </div>
               </div>
          </section>
     );
}
