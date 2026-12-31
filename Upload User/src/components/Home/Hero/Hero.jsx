"use client";

import { useState, useEffect } from "react";
import { useHomeData } from "@/context/HomeDataContext";
import OptimizedImage from "@/components/ui/OptimizedImage";
import Link from "next/link";
import { HiArrowNarrowRight } from "react-icons/hi";

const staticSlides = [
     {
          badge: "AI",
          subheading: "COURSE IN DELHI",
          startheading: "LEARN AI",
          midheading: "FROM BEGINNER",
          endheading: "TO ADVANCED",
          description: "Go from zero to job-ready with live, mentor-led AI training. Real projects, real tools, and 100% placement assistance.",
          buttonText: "EXPLORE PROGRAMS",
          buttonLink: "/courses",
          image: "/images/home-hero-slide-1.png"
     },
     {
          badge: "UX",
          subheading: "INDUSTRY-LED MENTORSHIP",
          startheading: "DESIGN SKILLS",
          midheading: "THAT GET YOU",
          endheading: "HIRED FAST",
          description: "Learn UI/UX design from industry leaders. Work on live projects, build real case studies, and fast-track your design career.",
          buttonText: "EXPLORE PROGRAMS",
          buttonLink: "/courses",
          image: "/images/home-hero-slide-1.png"
     },
     {
          badge: "PRO",
          subheading: "GLOBAL COMMUNITY",
          startheading: "MASTER TOOLS",
          midheading: "WITH ACTIVE",
          endheading: "COMMUNITY",
          description: "Collaborate with thousands of designers and product managers. Hands-on design learning with 100% placement assistance.",
          buttonText: "EXPLORE PROGRAMS",
          buttonLink: "/courses",
          image: "/images/home-hero-slide-1.png"
     }
];

export default function Hero({
     bgColor = "bg-[#0B0B0D]",
     activeDotColor = "bg-official"
}) {
     const { homeData } = useHomeData();
     const [currentSlide, setCurrentSlide] = useState(0);

     const slides = (homeData?.hero && homeData.hero.length > 0)
          ? homeData.hero.map((slide, idx) => {
               const fallback = staticSlides[idx] || staticSlides[0];

               const badge = slide?.badge?.trim() ? slide.badge.trim() : fallback.badge;
               const subheading = (slide?.subheading?.trim() || slide?.title?.trim()) || fallback.subheading;
               const startheading = slide?.startheading?.trim() || fallback.startheading;
               const midheading = slide?.midheading?.trim() || fallback.midheading;
               const endheading = slide?.endheading?.trim() || fallback.endheading;
               const description = slide?.description?.trim() || fallback.description;
               const buttonText = slide?.buttonName?.trim() || fallback.buttonText;
               const buttonLink = slide?.buttonLink?.trim() || fallback.buttonLink;
               const image = (slide?.image?.trim() || slide?.bgImage?.trim()) || fallback.image;

               return {
                    badge,
                    subheading,
                    startheading,
                    midheading,
                    endheading,
                    description,
                    buttonText,
                    buttonLink,
                    image
               };
          })
          : staticSlides;

     // Auto-play interval
     useEffect(() => {
          if (slides.length <= 1) return;
          const timer = setInterval(() => {
               setCurrentSlide((prev) => (prev + 1) % slides.length);
          }, 6000);
          return () => clearInterval(timer);
     }, [slides.length]);

     return (
          <section id="home-hero" className={`relative overflow-hidden text-white select-none ${bgColor} min-h-145 lg:min-h-160 flex items-center`}>
               <div className="relative w-full custom-width mx-auto px-4 sm:px-10 lg:px-16 pt-36 pb-16 lg:pt-40 lg:pb-20">
                    <div className="relative min-h-125 lg:min-h-130">
                         {slides.map((slide, index) => {
                              const isActive = index === currentSlide;
                              const HeadingTag = index === 0 ? "h1" : "h2";
                              return (
                                   <div
                                        key={index}
                                        className={`transition-all duration-700 ease-in-out ${isActive
                                                  ? "relative opacity-100 z-10 translate-y-0"
                                                  : "absolute inset-0 opacity-0 z-0 pointer-events-none translate-y-4"
                                             }`}
                                   >
                                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                                             {/* Left Column: Text & Content */}
                                             <div className="lg:col-span-6 xl:col-span-7 flex flex-col justify-center">
                                                  {/* Circle Badge + Subheading */}
                                                  <div className="flex items-center gap-3 mb-5">
                                                       <span
                                                            style={{ fontFamily: "'Barlow', sans-serif" }}
                                                            className="w-6 md:w-8 h-6 md:h-8 rounded-full bg-official text-[#0B0B0D] font-Barlow font-bold text-xs sm:text-sm flex items-center justify-center uppercase tracking-tight shrink-0 shadow-sm"
                                                       >
                                                            {slide.badge || "AI"}
                                                       </span>
                                                       <span
                                                            style={{ fontFamily: "'Barlow', sans-serif" }}
                                                            className="font-Barlow text-[13px] md:text-[17px] font-medium text-white tracking-[0.14em] uppercase"
                                                       >
                                                            {slide.subheading}
                                                       </span>
                                                  </div>

                                                  {/* Heading: Oswald 76px Bold */}
                                                  <HeadingTag
                                                       style={{ fontFamily: "'Oswald', serif" }}
                                                       className="font-Oswald font-bold text-[40px] sm:text-5xl md:text-6xl lg:text-[76px] leading-[1.03] md:leading-[77.5px] tracking-tight uppercase"
                                                  >
                                                       {slide.startheading && (
                                                            <span style={{ fontFamily: "'Oswald', serif" }} className="block text-white">
                                                                 {slide.startheading}
                                                            </span>
                                                       )}
                                                       {" "}
                                                       {slide.midheading && (
                                                            <span style={{ fontFamily: "'Oswald', serif" }} className="block text-official">
                                                                 {slide.midheading}
                                                            </span>
                                                       )}
                                                       {" "}
                                                       {slide.endheading && (
                                                            <span style={{ fontFamily: "'Oswald', serif" }} className="block text-white">
                                                                 {slide.endheading}
                                                            </span>
                                                       )}
                                                  </HeadingTag>

                                                  {/* Yellow Accent Bar */}
                                                  <div className="w-14 h-1 bg-official rounded-full mt-4 mb-5" />

                                                  {/* Paragraph Description: Barlow 20px Regular #C9CAD0 */}
                                                  <p
                                                       style={{ fontFamily: "'Barlow', sans-serif" }}
                                                       className="font-Barlow font-normal text-base sm:text-lg md:text-[20px] text-[#C9CAD0] leading-relaxed max-w-xl"
                                                  >
                                                       {slide.description}
                                                  </p>

                                                  {/* Button: Barlow 20px Bold #0B0B0D on #F7D10A */}
                                                  <div>
                                                       <Link
                                                            href={slide.buttonLink || "/courses"}
                                                            style={{ fontFamily: "'Barlow', sans-serif" }}
                                                            className="w-full md:w-63.75 h-14 mt-7 md:mt-8 flex items-center justify-center gap-3 rounded-lg bg-official hover:bg-[#FFE033] text-[#0B0B0D] font-Barlow font-bold text-base md:text-[18px] tracking-wide uppercase transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-official/15"
                                                       >
                                                            <span>{slide.buttonText}</span>
                                                            <HiArrowNarrowRight className="w-6 h-6" />
                                                       </Link>
                                                  </div>
                                             </div>

                                             {/* Right Column: Slide Image / Illustration */}
                                             <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center w-full">
                                                  <div className="relative w-full max-w-140 flex items-center justify-center p-0 sm:p-0">
                                                       <OptimizedImage
                                                            src={slide.image}
                                                            alt={`${slide.startheading || "Hero"} ${slide.midheading || ""} ${slide.endheading || ""}`}
                                                            width={560}
                                                            height={400}
                                                            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 560px"
                                                            objectFit="contain"
                                                            crop="fit"
                                                            className="w-full h-auto max-h-105 sm:max-h-115 lg:max-h-125 object-contain object-center drop-shadow-2xl transition-transform duration-700 ease-out"
                                                            priority={index === 0}
                                                            fetchPriority={index === 0 ? "high" : undefined}
                                                            fallbackSrc="/images/home-hero-slide-1.png"
                                                       />
                                                  </div>
                                             </div>
                                        </div>
                                   </div>
                              );
                         })}
                    </div>

                    {/* Dot Indicators */}
                    {slides.length > 1 && (
                         <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
                              {slides.map((_, index) => (
                                   <button
                                        key={index}
                                        onClick={() => setCurrentSlide(index)}
                                        className="h-8 flex items-center justify-center cursor-pointer px-1"
                                        aria-label={`Go to slide ${index + 1}`}
                                   >
                                        <span
                                             className={`block rounded-full transition-all duration-300 ${index === currentSlide
                                                       ? `w-8 h-2.5 ${activeDotColor}`
                                                       : "w-2.5 h-2.5 bg-white/30 hover:bg-white/60"
                                                  }`}
                                        />
                                   </button>
                              ))}
                         </div>
                    )}
               </div>
          </section>
     );
}
