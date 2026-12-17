"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { FaQuoteLeft, FaRegStar, FaStar, FaStarHalfStroke } from "react-icons/fa6";
import { FiArrowUpRight, FiX } from "react-icons/fi";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { useHomeData } from "@/context/HomeDataContext";

const DEFAULT_GOOGLE_REVIEW_URL = "https://www.google.com/search?q=Weekend+UX+New+Delhi+Reviews";

const DEFAULT_TESTIMONIALS = [
     {
          name: "Aastha Sharma",
          avatar: "",
          rating: 5,
          text: `"I'm writing this review while pursuing the course. Piyush is an industry expert who can teach every aspect of design. I highly recommend to anyone looking to embark on a career in UI/UX design or enhance their existing skill set."`,
          dateLabel: "4 months ago",
     },
     {
          name: "Anas Warsi",
          avatar: "",
          rating: 5,
          text: `"I recommend learning UI/UX Design Course, UX Design Course, UI Design Course, Product Design Course from here. The teachers are really good. I believe it's the best online institute."`,
          dateLabel: "4 months ago",
     },
     {
          name: "Shikhar Raman",
          avatar: "",
          rating: 5,
          text: `"Pursued my product design course from Weekend UX, and found the trainers very helpful and professional. Thank You Piyush sir for your guidance."`,
          dateLabel: "6 months ago",
     },
     {
          name: "David Kim",
          avatar: "",
          rating: 4.5,
          text: `"Extremely well-structured courses with deep insights into modern design workflows. The live critiques and practical exercises made complex UX concepts easy to grasp."`,
          dateLabel: "7 months ago",
     },
     {
          name: "Aisha Patel",
          avatar: "",
          rating: 5,
          text: `"Great learning environment and superb mentorship team. The interactive sessions and portfolio feedback added immense value to my career."`,
          dateLabel: "8 months ago",
     },
];

function getInitials(nameStr = "") {
     const parts = nameStr.trim().split(/\s+/).filter(Boolean);
     if (parts.length === 0) return "UX";
     if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
     return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function normalizeRating(rawRating) {
     const parsed = Number(rawRating);
     if (!Number.isFinite(parsed) || parsed <= 0) return 5;
     return Math.min(5, Math.max(1, parsed));
}

function formatRelativeDate(dateInput) {
     if (!dateInput) return "";
     const date = new Date(dateInput);
     if (Number.isNaN(date.getTime())) return "";
     const diffMs = Date.now() - date.getTime();
     if (diffMs < 0) return "Recently";
     const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
     if (days < 1) return "Today";
     if (days < 7) return `${days} ${days === 1 ? "day" : "days"} ago`;
     const weeks = Math.floor(days / 7);
     if (days < 30) return `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
     const months = Math.floor(days / 30);
     if (months < 12) return `${months} ${months === 1 ? "month" : "months"} ago`;
     const years = Math.floor(months / 12);
     return `${years} ${years === 1 ? "year" : "years"} ago`;
}

function StarRating({ rating = 5 }) {
     const safeRating = normalizeRating(rating);
     return (
          <div className="flex items-center gap-1" aria-label={`${safeRating} out of 5 stars`}>
               {[1, 2, 3, 4, 5].map((pos) => {
                    if (safeRating >= pos) {
                         return <FaStar key={pos} aria-hidden="true" className="text-official text-sm" />;
                    }
                    if (safeRating >= pos - 0.5) {
                         return <FaStarHalfStroke key={pos} aria-hidden="true" className="text-official text-sm" />;
                    }
                    return <FaRegStar key={pos} aria-hidden="true" className="text-[#1C1C1C]/25 text-sm" />;
               })}
          </div>
     );
}

function AvatarBadge({ avatar, name }) {
     if (avatar) {
          return (
               <div className="w-10 h-10 rounded-full overflow-hidden bg-official/20 ring-1 ring-[#1C1C1C]/10 shrink-0">
                    <OptimizedImage
                         src={avatar}
                         alt={`${name} review`}
                         width={80}
                         height={80}
                         className="w-full h-full object-cover object-top"
                         sizes="40px"
                    />
               </div>
          );
     }
     return (
          <div
               aria-hidden="true"
               className="w-10 h-10 rounded-full bg-official text-[#1C1C1C] font-bold text-xs flex items-center justify-center shrink-0 select-none ring-1 ring-[#1C1C1C]/10"
          >
               {getInitials(name)}
          </div>
     );
}

const Testimonials = ({ data }) => {
     const { homeData, testimonialsData } = useHomeData();
     const pathname = usePathname();
     const sliderRef = useRef(null);
     const [currentIndex, setCurrentIndex] = useState(0);
     const [maxIndex, setMaxIndex] = useState(0);
     const [activeReview, setActiveReview] = useState(null);

     const isLocation = Boolean(pathname && pathname.startsWith("/location"));

     const testimonialsList = useMemo(() => {
          if (testimonialsData && Array.isArray(testimonialsData) && testimonialsData.length > 0) {
               return testimonialsData.map((review) => ({
                    name: review.name,
                    avatar: review.avatar || "",
                    rating: normalizeRating(review.rating),
                    text: review.quote || "",
                    dateLabel: formatRelativeDate(review.createdAt) || "Verified review",
               }));
          }
          return DEFAULT_TESTIMONIALS;
     }, [testimonialsData]);

     const { averageRating, totalReviews } = useMemo(() => {
          const count = testimonialsList.length;
          if (count === 0) return { averageRating: "5.0", totalReviews: 0 };
          const sum = testimonialsList.reduce((acc, item) => acc + normalizeRating(item.rating), 0);
          return {
               averageRating: (sum / count).toFixed(1),
               totalReviews: count,
          };
     }, [testimonialsList]);

     const testimonialsConf = homeData?.testimonials;
     const badgeText = testimonialsConf?.badgeText?.trim() || "STUDENT REVIEWS";
     const startTitle = testimonialsConf?.startheading?.trim() || data?.startTitle || "What Our";
     const midTitle = testimonialsConf?.midheading?.trim() || data?.midTitle || "Students";
     const endTitle = testimonialsConf?.endheading?.trim() || data?.endTitle || "Say About Us";
     const testimonialsDescription = isLocation
          ? "Our students have gone on to build successful careers with leading organizations across diverse industries, showcasing the skills, knowledge, and confidence they gained through our programs."
          : testimonialsConf?.description?.trim() ||
            data?.description ||
            "Our students have gone on to build successful careers with leading organizations across diverse industries, showcasing the skills, knowledge, and confidence they gained through our programs.";

     const googleReviewHref = testimonialsConf?.googleReviewUrl?.trim() || DEFAULT_GOOGLE_REVIEW_URL;

     const getVisibleCount = () => {
          if (typeof window === "undefined") return 3;
          if (window.innerWidth >= 1024) return 3;
          if (window.innerWidth >= 640) return 2;
          return 1;
     };

     useEffect(() => {
          const updateBounds = () => {
               const visible = getVisibleCount();
               setMaxIndex(Math.max(testimonialsList.length - visible, 0));
          };
          updateBounds();
          window.addEventListener("resize", updateBounds);
          return () => window.removeEventListener("resize", updateBounds);
     }, [testimonialsList.length]);

     useEffect(() => {
          if (!activeReview) return;
          const handleKeyDown = (e) => {
               if (e.key === "Escape") setActiveReview(null);
          };
          document.addEventListener("keydown", handleKeyDown);
          return () => document.removeEventListener("keydown", handleKeyDown);
     }, [activeReview]);

     const scrollToCard = (targetIndex) => {
          const slider = sliderRef.current;
          if (!slider || !slider.children[targetIndex]) return;
          const clamped = Math.max(0, Math.min(targetIndex, maxIndex));
          setCurrentIndex(clamped);
          const firstLeft = slider.children[0].offsetLeft;
          const cardLeft = slider.children[clamped].offsetLeft;
          slider.scrollTo({
               left: cardLeft - firstLeft,
               behavior: "smooth",
          });
     };

     const handleSliderScroll = () => {
          const slider = sliderRef.current;
          if (!slider || !slider.children.length) return;
          const firstLeft = slider.children[0].offsetLeft;
          const currentLeft = slider.scrollLeft;
          let closest = 0;
          let minDiff = Infinity;
          Array.from(slider.children).forEach((child, idx) => {
               const diff = Math.abs(currentLeft - (child.offsetLeft - firstLeft));
               if (diff < minDiff) {
                    minDiff = diff;
                    closest = idx;
               }
          });
          setCurrentIndex(Math.min(closest, maxIndex));
     };

     return (
          <section className="w-full bg-white py-14 md:py-20 px-4 sm:px-6 lg:px-10 font-Barlow border-t border-[#1C1C1C]/6">
               <div className="max-w-300 mx-auto">
                    {/* Header Row: Left-Aligned Title, Auto-Calculated Rating Pill + Right-Aligned Slider Arrows */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                         <div className="max-w-3xl text-left">
                              {/* <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-official/25 text-[#1C1C1C] text-[11px] font-bold tracking-widest uppercase mb-3">
                                   {badgeText}
                              </span> */}

                              <h2 className="h2-section-title text-left font-Oswald text-neutral">
                                   {startTitle}{" "}
                                   <span className="text-[#f36600] italic font-semibold">
                                        {midTitle}
                                   </span>{" "}
                                   {endTitle}
                              </h2>

                              {testimonialsDescription && (
                                   <p className="para text-left text-neutral/75 mt-2.5">
                                        {testimonialsDescription}
                                   </p>
                              )}

                              <div className="mt-4 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#1C1C1C]/12 bg-white px-4 py-1.5 text-xs sm:text-[13px] text-[#1C1C1C]/75">
                                   <span>Rated</span>
                                   <strong className="font-bold text-[#1C1C1C]">{averageRating}/5</strong>
                                   <span>on</span>
                                   <span className="font-semibold text-[#1C1C1C]">Google</span>
                                   <span>by</span>
                                   <strong className="font-bold text-[#1C1C1C]">
                                        {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
                                   </strong>
                              </div>
                         </div>

                         {/* Slider Navigation Arrows */}
                         {testimonialsList.length > 1 && (
                              <div className="flex items-center gap-2.5 shrink-0 self-start md:self-end">
                                   <button
                                        type="button"
                                        onClick={() => scrollToCard(currentIndex - 1)}
                                        disabled={currentIndex === 0}
                                        aria-label="Previous Testimonial"
                                        className="w-10 h-10 rounded-full border border-[#1C1C1C]/15 bg-white text-[#1C1C1C] flex items-center justify-center hover:bg-[#1C1C1C] hover:text-white transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                                   >
                                        <IoIosArrowBack size={16} />
                                   </button>
                                   <button
                                        type="button"
                                        onClick={() => scrollToCard(currentIndex + 1)}
                                        disabled={currentIndex >= maxIndex}
                                        aria-label="Next Testimonial"
                                        className="w-10 h-10 rounded-full border border-[#1C1C1C]/15 bg-white text-[#1C1C1C] flex items-center justify-center hover:bg-[#1C1C1C] hover:text-white transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                                   >
                                        <IoIosArrowForward size={16} />
                                   </button>
                              </div>
                         )}
                    </div>

                    {/* Reviews Slider */}
                    <div
                         ref={sliderRef}
                         onScroll={handleSliderScroll}
                         className="mt-8 md:mt-10 flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory hide-scrollbar pb-2"
                    >
                         {testimonialsList.map((item, idx) => {
                              const isLong = item.text && item.text.length > 165;
                              return (
                                   <article
                                        key={`${item.name}-${idx}`}
                                        className="snap-start shrink-0 w-[86vw] sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-13.5px)] rounded-2xl bg-white p-6 border border-[#1C1C1C]/10 flex flex-col justify-between min-h-[285px]"
                                   >
                                        <div>
                                             {/* Opening Quote Icon */}
                                             <FaQuoteLeft
                                                  aria-hidden="true"
                                                  className="text-xl text-official mb-3"
                                             />

                                             {/* Star Rating */}
                                             <div className="mb-3.5">
                                                  <StarRating rating={item.rating} />
                                             </div>

                                             {/* Review Text */}
                                             <p className="text-sm sm:text-[15px] leading-relaxed text-[#1C1C1C]/80 line-clamp-5">
                                                  {item.text}
                                             </p>

                                             {isLong && (
                                                  <button
                                                       type="button"
                                                       onClick={() => setActiveReview(item)}
                                                       className="normal-case mt-2 text-xs font-semibold text-[#1C1C1C] underline decoration-official decoration-2 underline-offset-4 hover:text-official cursor-pointer transition-colors"
                                                  >
                                                       View more
                                                  </button>
                                             )}
                                        </div>

                                        {/* Card Footer */}
                                        <div className="mt-5 pt-4 border-t border-[#1C1C1C]/10 flex items-center justify-between gap-3">
                                             <div className="flex items-center gap-3 min-w-0">
                                                  <AvatarBadge avatar={item.avatar} name={item.name} />
                                                  <div className="min-w-0">
                                                       <h3 className="text-sm font-bold text-[#1C1C1C] leading-tight truncate">
                                                            {item.name}
                                                       </h3>
                                                       <span className="block text-[11px] text-[#1C1C1C]/50 leading-tight mt-0.5 truncate">
                                                            {item.dateLabel}
                                                       </span>
                                                  </div>
                                             </div>

                                             <span className="text-[11px] font-medium text-[#1C1C1C]/55 shrink-0">
                                                  Google review
                                             </span>
                                        </div>
                                   </article>
                              );
                         })}
                    </div>

                    {/* Google Action Buttons */}
                    <div className="mt-8 md:mt-10 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center sm:justify-start gap-3 sm:gap-4">
                         <a
                              href={googleReviewHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full sm:w-auto normal-case inline-flex items-center justify-center gap-2 h-12 rounded-[6px] bg-official text-neutral hover:bg-official/80 font-bold text-sm px-6 transition-all duration-300"
                         >
                              <span>Rate us on Google</span>
                              <FiArrowUpRight size={16} aria-hidden="true" />
                         </a>

                         <a
                              href={googleReviewHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full sm:w-auto normal-case inline-flex items-center justify-center gap-2 h-12 rounded-[6px] border border-[#1C1C1C]/25 bg-white text-[#1C1C1C] hover:border-transparent hover:bg-official hover:text-neutral font-semibold text-sm px-6 transition-all duration-300"
                         >
                              <span>Read all reviews on Google</span>
                              <FiArrowUpRight size={16} aria-hidden="true" />
                         </a>
                    </div>
               </div>

               {/* Full Review Modal for "View more" */}
               {activeReview && (
                    <div
                         role="dialog"
                         aria-modal="true"
                         aria-label={`Review by ${activeReview.name}`}
                         onClick={() => setActiveReview(null)}
                         className="fixed inset-0 z-1002 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
                    >
                         <div
                              onClick={(e) => e.stopPropagation()}
                              className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl relative space-y-4"
                         >
                              <button
                                   type="button"
                                   onClick={() => setActiveReview(null)}
                                   aria-label="Close review"
                                   className="w-8 h-8 rounded-full bg-[#FAF8F2] text-[#1C1C1C] flex items-center justify-center hover:bg-[#1C1C1C] hover:text-official transition-colors cursor-pointer absolute top-4 right-4"
                              >
                                   <FiX size={16} />
                              </button>

                              <StarRating rating={activeReview.rating} />

                              <p className="text-sm sm:text-base leading-relaxed text-[#1C1C1C]/85">
                                   {activeReview.text}
                              </p>

                              <div className="pt-4 border-t border-[#1C1C1C]/10 flex items-center justify-between gap-3">
                                   <div className="flex items-center gap-3">
                                        <AvatarBadge avatar={activeReview.avatar} name={activeReview.name} />
                                        <div>
                                             <p className="text-sm font-bold text-[#1C1C1C]">{activeReview.name}</p>
                                             <span className="text-xs text-[#1C1C1C]/50">{activeReview.dateLabel}</span>
                                        </div>
                                   </div>
                                   <span className="text-xs font-medium text-[#1C1C1C]/55">Google review</span>
                              </div>
                         </div>
                    </div>
               )}
          </section>
     );
};

export default Testimonials;
