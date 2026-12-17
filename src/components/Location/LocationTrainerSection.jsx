"use client";

import Link from "next/link";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { FiBriefcase } from "react-icons/fi";
import { HiOutlineAcademicCap } from "react-icons/hi2";
import { HiArrowNarrowRight } from "react-icons/hi";
import { FaLinkedinIn } from "react-icons/fa";

export default function LocationTrainerSection({ trainerSection }) {
     const trainer = trainerSection?.trainer;
     if (!trainer || !trainer.name) {
          return null;
     }

     const heading = (trainerSection?.heading && trainerSection.heading.trim())
          ? trainerSection.heading.trim()
          : "";
     const subheading = (trainerSection?.subheading && trainerSection.subheading.trim())
          ? trainerSection.subheading.trim()
          : "";
     const headingSplitIndex = heading.lastIndexOf(" ");

     const linkedinHref = trainer.linkedinUrl && trainer.linkedinUrl.trim()
          ? (/^https?:\/\//i.test(trainer.linkedinUrl.trim()) ? trainer.linkedinUrl.trim() : `https://${trainer.linkedinUrl.trim()}`)
          : "";
     const demoHref = trainer.demoButtonLink && trainer.demoButtonLink.trim() && trainer.demoButtonLink.trim() !== "#"
          ? trainer.demoButtonLink.trim()
          : "";

     const expertiseList = Array.isArray(trainer.expertise) ? trainer.expertise.filter(Boolean) : [];
     const hasMetrics = Boolean(trainer.experience?.trim() || trainer.studentsTrained?.trim());
     const hasBothMetrics = Boolean(trainer.experience?.trim() && trainer.studentsTrained?.trim());

     const handleDemoClick = () => {
          if (typeof window !== "undefined") {
               window.dispatchEvent(new CustomEvent("openLeadModal"));
          }
     };

     const ctaClassName =
          "inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-[6px] bg-official hover:bg-official/80 font-Barlow text-xs md:text-sm font-bold uppercase text-neutral transition-all duration-300 cursor-pointer";

     return (
          <section
               aria-label={heading || trainer.name}
               className="w-full bg-[#FAF8F2] py-12 md:py-18 px-4 sm:px-6 lg:px-10 border-y border-[#E8E2D0]/80 font-Barlow"
          >
               <div className="max-w-300 mx-auto">
                    {(heading || subheading) && (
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
                              {subheading && (
                                   <p className="mt-4 md:mt-5 max-w-205 text-left font-Barlow para font-medium text-neutral/80">
                                        {subheading}
                                   </p>
                              )}
                         </div>
                    )}

                    {/* Pixel-Aligned Trainer Template Card (1200px max width matching other sections) */}
                    <div className="w-full bg-white rounded-[20px] border border-[#1C1C1C]/10 shadow-[0_14px_40px_rgba(11,11,13,0.06)] p-5 sm:p-7 md:p-8">
                         <div className="grid grid-cols-1 md:grid-cols-[290px_1fr] lg:grid-cols-[320px_1fr] gap-6 md:gap-8 lg:gap-9 items-stretch">
                              {/* Left Portrait Image */}
                              <div className="relative w-full aspect-[4/4.3] md:aspect-auto md:h-full min-h-[270px] sm:min-h-[320px] md:min-h-[360px] rounded-xl overflow-hidden bg-[#ECEAE4]">
                                   {trainer.image ? (
                                        <OptimizedImage
                                             src={trainer.image}
                                             alt={trainer.name}
                                             width={400}
                                             height={460}
                                             className="w-full h-full object-cover object-top"
                                             sizes="(max-width: 768px) 100vw, 340px"
                                        />
                                   ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-[#1C1C1C] text-[#F7D10A] font-Oswald text-6xl font-bold select-none">
                                             {trainer.name.charAt(0).toUpperCase()}
                                        </div>
                                   )}
                              </div>

                              {/* Right Details Column */}
                              <div className="flex flex-col justify-between text-left min-w-0">
                                   <div>
                                        <h3 className="font-Barlow text-[26px] sm:text-[30px] font-bold text-[#1C1C1C] leading-[1.2] tracking-tight">
                                             {trainer.name}
                                        </h3>

                                        {trainer.role && (
                                             <p className="mt-1 font-Barlow text-[16px] sm:text-[17px] font-medium text-[#1C1C1C]/65">
                                                  {trainer.role}
                                             </p>
                                        )}

                                        {hasMetrics && (
                                             <div className="mt-4 flex flex-wrap items-center gap-y-2 gap-x-5 text-[14px] sm:text-[15px] font-medium text-[#1C1C1C]/75">
                                                  {trainer.experience && (
                                                       <span className="inline-flex items-center gap-2">
                                                            <FiBriefcase className="w-4 h-4 text-[#1C1C1C]/70 shrink-0" aria-hidden="true" />
                                                            <span>{trainer.experience}</span>
                                                       </span>
                                                  )}
                                                  {hasBothMetrics && (
                                                       <span className="hidden sm:inline-block h-4 w-px bg-[#1C1C1C]/15" aria-hidden="true" />
                                                  )}
                                                  {trainer.studentsTrained && (
                                                       <span className="inline-flex items-center gap-2">
                                                            <HiOutlineAcademicCap className="w-[18px] h-[18px] text-[#1C1C1C]/70 shrink-0" aria-hidden="true" />
                                                            <span>{trainer.studentsTrained}</span>
                                                       </span>
                                                  )}
                                             </div>
                                        )}

                                        {trainer.bio && (
                                             <p className="mt-4 sm:mt-5 font-Barlow text-[15px] sm:text-[16px] leading-[1.65] text-[#1C1C1C]/75">
                                                  {trainer.bio}
                                             </p>
                                        )}

                                        {expertiseList.length > 0 && (
                                             <div className="mt-5">
                                                  <p className="font-Barlow text-[14px] font-bold text-[#1C1C1C]">
                                                       Expertise in
                                                  </p>
                                                  <div className="mt-2.5 flex flex-wrap gap-2">
                                                       {expertiseList.map((skill, idx) => (
                                                            <span
                                                                 key={`${skill}-${idx}`}
                                                                 className="inline-flex items-center rounded-[6px] bg-[#F5F3EC] border border-[#1C1C1C]/10 px-3.5 py-1.5 font-Barlow text-[13px] font-medium text-[#1C1C1C]/85"
                                                            >
                                                                 {skill}
                                                            </span>
                                                       ))}
                                                  </div>
                                             </div>
                                        )}
                                   </div>

                                   {/* Bottom Action Buttons */}
                                   <div
                                        className={`mt-6 pt-1 grid grid-cols-1 ${
                                             linkedinHref ? "sm:grid-cols-2" : "sm:grid-cols-1"
                                        } gap-3.5`}
                                   >
                                        {linkedinHref && (
                                             <a
                                                  href={linkedinHref}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="inline-flex items-center justify-center gap-2.5 h-12 px-5 rounded-[6px] border border-[#1C1C1C]/25 bg-white hover:bg-[#FAF8F2] hover:border-[#1C1C1C] font-Barlow text-xs md:text-sm font-bold uppercase text-neutral transition-all duration-300"
                                             >
                                                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#1C1C1C] text-[#F7D10A] shrink-0">
                                                       <FaLinkedinIn size={13} aria-hidden="true" />
                                                  </span>
                                                  <span>{trainer.linkedinButtonText || "View LinkedIn"}</span>
                                             </a>
                                        )}

                                        {demoHref ? (
                                             /^https?:\/\//i.test(demoHref) ? (
                                                  <a
                                                       href={demoHref}
                                                       target="_blank"
                                                       rel="noopener noreferrer"
                                                       className={ctaClassName}
                                                  >
                                                       <span>{trainer.demoButtonText || "Book a Demo Class"}</span>
                                                       <HiArrowNarrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
                                                  </a>
                                             ) : (
                                                  <Link href={demoHref} prefetch={false} className={ctaClassName}>
                                                       <span>{trainer.demoButtonText || "Book a Demo Class"}</span>
                                                       <HiArrowNarrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
                                                  </Link>
                                             )
                                        ) : (
                                             <button type="button" onClick={handleDemoClick} className={ctaClassName}>
                                                  <span>{trainer.demoButtonText || "Book a Demo Class"}</span>
                                                  <HiArrowNarrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
                                             </button>
                                        )}
                                   </div>
                              </div>
                         </div>
                    </div>
               </div>
          </section>
     );
}
