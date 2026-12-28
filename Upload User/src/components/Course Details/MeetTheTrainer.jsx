"use client";

import { useRef, useState, useEffect } from "react";
import { Star } from "lucide-react";
import { FaLinkedinIn, FaGithub } from "react-icons/fa";
import { IoIosArrowForward, IoIosArrowBack } from "react-icons/io";
import { getOptimizedCloudinaryUrl } from "@/utils/cloudinary";

export default function MeetTheTrainer({ data }) {
  const defaultTrainers = [
    {
      name: "Pyush Anand",
      role: "Principal Product & UX Design Manager",
      bio: "Principal Product & UX Design Manager with 15 yrs experience. Expert in AI Workflows, Product Strategy, and Enterprise UX Design.",
      rating: "4.9/5",
      students: "400+ Students",
      image: "/images/pyush-anand.webp",
      github: "https://github.com",
      linkedin: "https://linkedin.com"
    },
    {
      name: "Kumar Skand",
      role: "Lead UX Designer",
      bio: "Lead UX Designer with 10 yrs experience. Specialist in User Research, Predictive Analytics, and Interaction Design.",
      rating: "4.9/5",
      students: "250+ Students",
      image: "/images/hrishabh-data.webp",
      github: "https://github.com",
      linkedin: "https://linkedin.com"
    },
    {
      name: "Hrishabh Data",
      role: "Lead UI Designer",
      bio: "Lead UI Designer with 5 yrs experience. Mentoring on High-Fidelity Figma Prototyping, UI Micro-Interactions, and Modern Design Systems.",
      rating: "4.9/5",
      students: "180+ Students",
      image: "/images/kumar-skand.webp",
      github: "https://github.com",
      linkedin: "https://linkedin.com"
    },
    {
      name: "Hrishabh Data",
      role: "Seo specialist",
      bio: "Lead Seo Specialist with 8 yrs experience. Mentoring on High-Fidelity Seo Optimization.",
      rating: "4.9/5",
      students: "250+ Students",
      image: "/images/seo-specialist-trainer.webp",
      github: "https://github.com",
      linkedin: "https://linkedin.com"
    }
  ];

  const title = data?.trainers?.title || "Meet The Trainers";
  const titleSplit = title.lastIndexOf(" ");
  const subtitle = data?.trainers?.subtitle || "Get 1-on-1 mentorship and practical insights from active design leads and managers at top companies.";
  const trainersList = (Array.isArray(data?.trainers?.items) && data.trainers.items.length > 0)
    ? data.trainers.items
    : defaultTrainers;

  const sliderRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [maxIndex, setMaxIndex] = useState(0);
  const isProgrammaticScrollRef = useRef(false);
  const scrollTimeoutRef = useRef(null);

  // Calculate visible cards and maxIndex based on screen width
  useEffect(() => {
    const updateMaxIndex = () => {
      let visible = 3;
      if (typeof window !== "undefined") {
        if (window.innerWidth < 768) {
          visible = 1;
        } else if (window.innerWidth < 1024) {
          visible = 2;
        }
      }
      const newMax = Math.max(0, trainersList.length - visible);
      setMaxIndex(newMax);
      setCurrentIndex((prev) => Math.min(prev, newMax));
    };

    updateMaxIndex();
    window.addEventListener("resize", updateMaxIndex);
    return () => window.removeEventListener("resize", updateMaxIndex);
  }, [trainersList.length]);

  // Scroll to a specific card index
  const scrollToIndex = (index) => {
    const slider = sliderRef.current;
    if (!slider || !slider.children[index]) return;

    const targetCard = slider.children[index];
    const firstCard = slider.children[0];
    const targetLeft = targetCard.offsetLeft - firstCard.offsetLeft;

    isProgrammaticScrollRef.current = true;
    setCurrentIndex(index);

    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);

    slider.scrollTo({
      left: targetLeft,
      behavior: "smooth",
    });

    scrollTimeoutRef.current = setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 450);
  };

  const scroll = (direction) => {
    const newIndex =
      direction === "left"
        ? Math.max(currentIndex - 1, 0)
        : Math.min(currentIndex + 1, maxIndex);
    scrollToIndex(newIndex);
  };

  // Sync scroll position with dots indicator
  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    let ticking = false;

    const handleScroll = () => {
      if (isProgrammaticScrollRef.current) return;

      if (!ticking) {
        requestAnimationFrame(() => {
          if (!slider || !slider.children.length) return;

          const firstCardLeft = slider.children[0].offsetLeft;
          const scrollLeft = slider.scrollLeft;

          let closestIndex = 0;
          let minDistance = Infinity;

          Array.from(slider.children).forEach((child, idx) => {
            const childLeft = child.offsetLeft - firstCardLeft;
            const distance = Math.abs(scrollLeft - childLeft);
            if (distance < minDistance) {
              minDistance = distance;
              closestIndex = idx;
            }
          });

          setCurrentIndex(Math.max(0, Math.min(closestIndex, maxIndex)));
          ticking = false;
        });
        ticking = true;
      }
    };

    slider.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      slider.removeEventListener("scroll", handleScroll);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, [maxIndex]);

  return (
    <section className="w-full bg-[#F8F6EE] py-10 sm:py-16 md:py-20 border-b border-zinc-200/80 font-Barlow button-neutral">
      <div className="custom-width px-4 sm:px-6 lg:px-16 mx-auto">
        
        {/* Section Header */}
        <div className="text-start md:text-center space-y-2.5 max-w-2xl mx-auto mb-5 md:mb-14">
          <h2 className="font-Oswald h2-section-title text-zinc-900 mt-2">
            {titleSplit > 0 ? (
              <>
                {title.slice(0, titleSplit)}{" "}
                <span className="text-[#f36600] font-semibold italic">{title.slice(titleSplit + 1)}</span>
              </>
            ) : title}
          </h2>
          <p className="font-Barlow para">
            {subtitle}
          </p>
        </div>

        {/* Carousel Container */}
        <div className="relative">
          {/* Desktop Floating Left Arrow */}
          {maxIndex > 0 && (
            <button
              type="button"
              onClick={() => scroll("left")}
              disabled={currentIndex === 0}
              aria-label="Previous trainer"
              className="hidden md:flex absolute -left-4 lg:-left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white border border-zinc-200/90 shadow-md items-center justify-center text-zinc-800 hover:bg-[#f36600] hover:text-white hover:border-official transition-all duration-200 cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-zinc-800 disabled:hover:border-zinc-200/90"
            >
              <IoIosArrowBack size={18} />
            </button>
          )}

          {/* Carousel Slider */}
          <div
            ref={sliderRef}
            className="flex gap-6 lg:gap-8 overflow-x-auto hide-scrollbar py-4 -my-3 px-1"
          >
            {trainersList.map((trainer, idx) => (
              <div
                key={idx}
                className="w-[90vw] sm:w-[340px] md:w-[calc((100%-24px)/2)] lg:w-[calc((100%-64px)/3)] shrink-0 bg-white rounded-2xl overflow-hidden border border-zinc-200/90 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
              >
                {/* Trainer Photo Header (Blurred) */}
                <div className="relative w-full h-64 sm:h-72 bg-zinc-100 overflow-hidden">
                  <img
                    src={getOptimizedCloudinaryUrl(trainer.image, { width: 500, quality: "50", format: "auto", crop: "fill" }) || "/images/Trainer1.webp"}
                    alt={trainer.name || "Trainer"}
                    width="365"
                    height="288"
                    loading="lazy"
                    draggable="false"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 scale-110 select-none pointer-events-none"
                  />
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-7 flex flex-col justify-between flex-1 text-left">
                  <div className="space-y-2.5">
                    {/* Name + GitHub/LinkedIn Icon (GitHub / LinkedIn icon blurred) */}
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-Oswald font-bold text-2xl sm:text-3xl text-black group-hover:text-official transition-colors">
                        {trainer.name || "Trainer Name"}
                      </h3>
                      {(trainer.github || trainer.linkedin) && (
                        <a
                          href={trainer.github || trainer.linkedin || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-8 h-8 rounded-full bg-zinc-100 text-zinc-700 flex items-center justify-center hover:bg-official hover:text-zinc-950 transition-colors shrink-0 blur-md pointer-events-none select-none"
                          aria-label={`${trainer.name} Profile`}
                        >
                          {trainer.github ? <FaGithub size={14} /> : <FaLinkedinIn size={14} />}
                        </a>
                      )}
                    </div>

                    {/* Role Tag */}
                    <p className="text-lg font-extrabold uppercase tracking-wider text-black/90 font-Barlow">
                      {trainer.role || "MENTOR"}
                    </p>

                    {/* Bio */}
                    <p className="font-Barlow para line-clamp-3">
                      {trainer.bio || "Experienced industry practitioner and mentor."}
                    </p>
                  </div>

                  {/* Footer Rating & Profile Link */}
                  <div className="pt-3 sm:pt-4 border-t border-zinc-150 flex items-center justify-between text-sm sm:text-sm font-Barlow">
                    <div className="flex items-center gap-1.5 font-extrabold text-zinc-900">
                      <span>{trainer.rating || "5.0/5"}</span>
                      <Star size={14} className="fill-amber-400 text-amber-400 shrink-0" />
                      {trainer.students && (
                        <span className="text-zinc-700 font-medium ml-0.5">({trainer.students})</span>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </div>

          {/* Desktop Floating Right Arrow */}
          {maxIndex > 0 && (
            <button
              type="button"
              onClick={() => scroll("right")}
              disabled={currentIndex >= maxIndex}
              aria-label="Next trainer"
              className="hidden md:flex absolute -right-4 lg:-right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white border border-zinc-200/90 shadow-md items-center justify-center text-zinc-800 hover:bg-official hover:text-black hover:border-official transition-all duration-200 cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-zinc-800 disabled:hover:border-zinc-200/90"
            >
              <IoIosArrowForward size={18} />
            </button>
          )}
        </div>

        {/* Bottom Pagination & Mobile Controls */}
        {maxIndex > 0 && (
          <div className="flex items-center justify-center gap-3 mt-8 md:mt-10">
            {/* Mobile Prev */}
            <button
              type="button"
              onClick={() => scroll("left")}
              disabled={currentIndex === 0}
              aria-label="Previous trainer"
              className="md:hidden w-10 h-10 rounded-full bg-white border border-zinc-200/90 shadow-xs flex items-center justify-center text-zinc-800 hover:bg-official hover:text-black transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <IoIosArrowBack size={16} />
            </button>

            {/* Dots */}
            <div className="flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full border border-zinc-200/80 shadow-xs">
              {Array.from({ length: maxIndex + 1 }).map((_, dotIdx) => {
                const isActive = currentIndex === dotIdx;
                return (
                  <button
                    key={dotIdx}
                    type="button"
                    onClick={() => scrollToIndex(dotIdx)}
                    aria-label={`Go to slide ${dotIdx + 1}`}
                    aria-current={isActive ? "true" : undefined}
                    className="min-w-6 min-h-6 px-1 flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-110"
                  >
                    <span
                      className={`block rounded-full transition-all duration-300 ${
                        isActive
                          ? "w-6 h-2 bg-[#f36600]"
                          : "w-2 h-2 bg-zinc-300 hover:bg-zinc-400"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Mobile Next */}
            <button
              type="button"
              onClick={() => scroll("right")}
              disabled={currentIndex >= maxIndex}
              aria-label="Next trainer"
              className="md:hidden w-10 h-10 rounded-full bg-white border border-zinc-200/90 shadow-xs flex items-center justify-center text-zinc-800 hover:bg-[#f36600] hover:text-white transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <IoIosArrowForward size={16} />
            </button>
          </div>
        )}

      </div>
    </section>
  );
}
