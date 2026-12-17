"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Lock, PlayCircle } from "lucide-react";
import { useLmsAuth } from "@/context/LmsAuthContext";
import { fetchLmsCourses } from "@/utils/lmsApi";
import OptimizedImage from "@/components/ui/OptimizedImage";

export default function LmsClassroomPage() {
     const { lmsSearchQuery } = useLmsAuth();
     const [courses, setCourses] = useState([]);
     const [loading, setLoading] = useState(true);
     const [error, setError] = useState("");
     const [lockedToast, setLockedToast] = useState("");

     useEffect(() => {
          let active = true;
          fetchLmsCourses()
               .then((data) => {
                    if (active) setCourses(data.courses || []);
               })
               .catch((err) => {
                    if (active) setError(err.message || "Failed to load classroom courses");
               })
               .finally(() => {
                    if (active) setLoading(false);
               });
          return () => {
               active = false;
          };
     }, []);

     const filteredCourses = useMemo(() => {
          const q = lmsSearchQuery.trim().toLowerCase();
          if (!q) return courses;
          return courses.filter(
               (c) =>
                    c.title?.toLowerCase().includes(q) ||
                    c.description?.toLowerCase().includes(q)
          );
     }, [courses, lmsSearchQuery]);

     return (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                         <h1 className="font-Oswald text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
                              Classroom
                         </h1>
                         <p className="text-sm text-zinc-500">
                              Watch curated video lessons right here and track your progress automatically.
                         </p>
                    </div>
               </div>

               {lockedToast && (
                    <div className="bg-[#FFF4CC] border border-[#F7C600] text-[#1C1C1C] px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between">
                         <span>{lockedToast}</span>
                         <button onClick={() => setLockedToast("")} className="underline cursor-pointer">
                              Dismiss
                         </button>
                    </div>
               )}

               {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-medium">
                         {error}
                    </div>
               )}

               {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                         {[1, 2, 3].map((n) => (
                              <div key={n} className="bg-white rounded-2xl border border-zinc-200 overflow-hidden animate-pulse">
                                   <div className="aspect-video bg-zinc-200" />
                                   <div className="p-4 sm:p-5 space-y-3">
                                        <div className="h-5 w-2/3 bg-zinc-200 rounded" />
                                        <div className="h-4 w-full bg-zinc-100 rounded" />
                                        <div className="h-6 w-full bg-zinc-200 rounded-full mt-4" />
                                   </div>
                              </div>
                         ))}
                    </div>
               ) : filteredCourses.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-dashed border-zinc-300 p-12 text-center">
                         <p className="text-base font-bold text-[#1C1C1C]">No courses available yet</p>
                         <p className="text-xs text-zinc-500 mt-1">
                              Courses added from Admin LMS Manager will appear here.
                         </p>
                    </div>
               ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                         {filteredCourses.map((course) => {
                              const percent = Math.min(100, Math.max(0, Number(course.progressPercent || 0)));
                              const cardContent = (
                                   <>
                                        {/* Thumbnail */}
                                        <div className="relative aspect-video bg-[#1C1C1C] overflow-hidden">
                                             {course.thumbnail ? (
                                                  <OptimizedImage
                                                       src={course.thumbnail}
                                                       alt={course.title}
                                                       width={640}
                                                       height={360}
                                                       crop="limit"
                                                       sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                                       objectFit="fill"
                                                       className={`w-full h-full object-fill transition-transform duration-300 ${
                                                            course.isPrivate ? "opacity-45 grayscale-[30%]" : "group-hover:scale-105"
                                                       }`}
                                                  />
                                             ) : (
                                                  <div className="w-full h-full flex items-center justify-center text-white/60">
                                                       <PlayCircle className="w-12 h-12" />
                                                  </div>
                                             )}

                                             {course.isPrivate && (
                                                  <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center gap-1.5 text-white">
                                                       <div className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-xs flex items-center justify-center">
                                                            <Lock className="w-5 h-5" />
                                                       </div>
                                                       <span className="text-sm font-bold tracking-wide">Private Course</span>
                                                  </div>
                                             )}
                                        </div>

                                        {/* Card Body */}
                                        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                                             <div>
                                                  <div className="flex items-start justify-between gap-2">
                                                       <h2 className="font-bold text-lg text-[#1C1C1C] line-clamp-1">
                                                            {course.title}
                                                       </h2>
                                                       <span className="text-[11px] font-semibold text-zinc-500 shrink-0 mt-1">
                                                            {course.totalLessons || 0} {course.totalLessons === 1 ? "lesson" : "lessons"}
                                                       </span>
                                                  </div>
                                                  {course.description && (
                                                       <p className="text-sm text-zinc-500 mt-1.5 line-clamp-2 leading-snug">
                                                            {course.description}
                                                       </p>
                                                  )}
                                             </div>

                                             {/* Progress Bar */}
                                             <div className="relative w-full h-6 rounded-full bg-zinc-200 overflow-hidden">
                                                  <div
                                                       className="h-full bg-official rounded-full transition-all duration-300"
                                                       style={{ width: `${percent}%`, backgroundColor: "var(--color-official, #F7D10A)" }}
                                                  />
                                                  <span className="absolute inset-y-0 left-3 z-10 flex items-center text-[11px] font-bold text-[#1C1C1C]">
                                                       {percent}%
                                                  </span>
                                             </div>
                                        </div>
                                   </>
                              );

                              if (course.isPrivate) {
                                   return (
                                        <button
                                             key={course._id}
                                             type="button"
                                             onClick={() =>
                                                  setLockedToast(`"${course.title}" is a Private Course. Contact Weekend UX team for access.`)
                                             }
                                             className="group text-left bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col cursor-pointer"
                                        >
                                             {cardContent}
                                        </button>
                                   );
                              }

                              return (
                                   <Link
                                        key={course._id}
                                        href={`/lms/classroom/course?id=${course._id}`}
                                        className="group bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs hover:shadow-md hover:border-[#F7C600] transition flex flex-col"
                                   >
                                        {cardContent}
                                   </Link>
                              );
                         })}
                    </div>
               )}
          </div>
     );
}
