"use client";

import Link from 'next/link';
import OptimizedImage from "@/components/ui/OptimizedImage";
import { Unlock } from "lucide-react";
import { useUserAuth } from "@/context/UserAuthContext";

const CourseImage = '/images/weekend-ux-program-image-template.webp';

export default function CourseCard({ course, setIsModal = false, priority = false, fetchPriority = undefined, className = "", widthClass = "w-full", titleTag: TitleTag = "h2" }) {
     const { isLoggedIn, isCourseUnlocked } = useUserAuth();

     const unlocked = isLoggedIn && isCourseUnlocked(course);
     const targetHref = unlocked ? "/dashboard" : `/courses/${course?.slug || course?._id}`;

     const handleClick = (e) => {
          if (setIsModal) setIsModal(false);
     };

     const imageSrc = course?.image || CourseImage;
     const rawAlt = course?.alt?.trim();
     const titleText = course?.title?.trim();
     const imageAlt = rawAlt
          ? (titleText && rawAlt.toLowerCase() === titleText.toLowerCase() ? `${rawAlt} course` : rawAlt)
          : (titleText ? `${titleText} course` : "Weekend UX course");

     return (
          <Link prefetch={false}
               href={targetHref}
               onClick={handleClick}
               className={`${widthClass} rounded-2xl min-h-90 md:min-h-114 bg-white shadow-md transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] flex flex-col cursor-pointer group relative block ${className}`}
          >
               {/* Image section */}
               <div className="relative rounded-t-2xl rounded-b-none overflow-hidden aspect-2/1 w-full shrink-0 bg-zinc-100">
                    <OptimizedImage
                         src={imageSrc}
                         alt={imageAlt}
                         className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                         sizes="(max-width: 640px) 90vw, (max-width: 1024px) 480px, 420px"
                         width={600}
                         height={300}
                         priority={priority}
                         fetchPriority={fetchPriority}
                    />

                    {/* Status Badge — sirf unlocked course par 'Unlocked' dikhega */}
                    {unlocked && (
                         <div className="absolute top-3 right-3 z-10">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500 text-white shadow-md">
                                   <Unlock size={13} /> Unlocked
                              </span>
                         </div>
                    )}
               </div>

               {/* Content */}
               <div className="px-3 md:px-4 pb-3 md:pb-4 pt-2 md:pt-4 flex flex-col grow justify-between">
                    <div>
                         {/* Title */}
                         <TitleTag className="font-Barlow text-[19px] md:text-[23px] lg:text-[25px] font-medium leading-8 md:leading-9 text-zinc-900 min-h-10 md:min-h-14 flex items-center group-hover:text-[20px] md:group-hover:text-[24px] lg:group-hover:text-[26px] group-hover:font-semibold transition-all duration-300">
                              {course?.title}
                         </TitleTag>

                         {/* Description */}
                         <p className="mt-0 md:mt-2 para text-zinc-500 font-Barlow line-clamp-2">
                              {course?.description || course?.overview || "AWS provides services for every domain such as computing, data storage, data analytics, robotics, and"}
                         </p>
                    </div>

                    {/* Metadata */}
                    <div className="flex items-center justify-between text-[13px] md:text-[15px] text-zinc-800 font-bold font-Barlow  pt-2 border-t border-zinc-100">
                         <p>
                              <span className="text-zinc-500 font-normal">Starts:</span> {course?.startdate || course?.deadline || "10th Dec, 26"}
                         </p>

                         <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition ${unlocked ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-zinc-50 text-zinc-700 border-zinc-200'}`}>
                              {unlocked ? "View Course →" : "View Details →"}
                         </span>
                    </div>
               </div>
          </Link>
     );
}
