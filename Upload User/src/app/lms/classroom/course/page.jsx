"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock, PlayCircle } from "lucide-react";
import {
     extractYouTubeVideoId,
     fetchLmsCourseById,
     toggleLmsLessonProgress,
} from "@/utils/lmsApi";

function LmsCoursePlayerContent() {
     const searchParams = useSearchParams();
     const courseId = searchParams?.get("id");

     const [course, setCourse] = useState(null);
     const [activeLessonId, setActiveLessonId] = useState(null);
     const [loading, setLoading] = useState(Boolean(courseId));
     const [toggling, setToggling] = useState(false);
     const [error, setError] = useState(courseId ? "" : "Course ID is missing.");

     useEffect(() => {
          if (!courseId) return;
          let active = true;
          fetchLmsCourseById(courseId)
               .then((data) => {
                    if (!active) return;
                    const loaded = data.course;
                    setCourse(loaded);
                    if (loaded?.lessons?.length > 0) {
                         const preferred =
                              loaded.lastLessonId && loaded.lessons.some((l) => l._id === loaded.lastLessonId)
                                   ? loaded.lastLessonId
                                   : loaded.lessons[0]._id;
                         setActiveLessonId(preferred);
                    }
               })
               .catch((err) => {
                    if (active) setError(err.message || "Failed to load course");
               })
               .finally(() => {
                    if (active) setLoading(false);
               });
          return () => {
               active = false;
          };
     }, [courseId]);

     const lessons = course?.lessons || [];
     const activeIndex = Math.max(0, lessons.findIndex((l) => l._id === activeLessonId));
     const activeLesson = lessons[activeIndex] || lessons[0] || null;

     const completedSet = new Set(course?.completedLessonIds || []);
     const isCurrentCompleted = activeLesson ? completedSet.has(activeLesson._id) : false;
     const ytVideoId = activeLesson ? extractYouTubeVideoId(activeLesson.youtubeUrl) : "";
     const percent = Math.min(100, Math.max(0, Number(course?.progressPercent || 0)));

     const handleToggleComplete = async (lessonId, mode = "toggle") => {
          if (!course || !lessonId || toggling) return;
          setToggling(true);
          try {
               const res = await toggleLmsLessonProgress(course._id, lessonId, mode);
               setCourse((prev) =>
                    prev
                         ? {
                                ...prev,
                                completedLessonIds: res.completedLessonIds,
                                completedCount: res.completedCount,
                                totalLessons: res.totalLessons,
                                progressPercent: res.progressPercent,
                           }
                         : prev
               );
          } catch (err) {
               setError(err.message || "Failed to update progress");
          } finally {
               setToggling(false);
          }
     };

     const handleCompleteAndNext = async () => {
          if (activeLesson && !isCurrentCompleted) {
               await handleToggleComplete(activeLesson._id, "complete");
          }
          if (activeIndex < lessons.length - 1) {
               setActiveLessonId(lessons[activeIndex + 1]._id);
          }
     };

     if (loading) {
          return (
               <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
                    <div className="h-96 bg-white rounded-2xl border border-zinc-200 animate-pulse" />
               </div>
          );
     }

     if (error && !course) {
          return (
               <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4">
                    <Link
                         href="/lms/classroom"
                         className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1C1C1C] hover:text-[#f36600]"
                    >
                         <ArrowLeft className="w-4 h-4" /> Back to Classroom
                    </Link>
                    <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-2xl text-sm font-medium">
                         {error}
                    </div>
               </div>
          );
     }

     if (!course) return null;

     return (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
               <Link
                    href="/lms/classroom"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-zinc-600 hover:text-[#1C1C1C] transition"
               >
                    <ArrowLeft className="w-4 h-4" /> Back to Classroom
               </Link>

               {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-xl text-xs font-medium">
                         {error}
                    </div>
               )}

               <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-4 sm:gap-6 items-start">
                    {/* LEFT SIDEBAR: COURSE PROGRESS + LESSON LIST */}
                    <aside className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-5 space-y-4 shadow-xs">
                         <div>
                              <h1 className="font-bold text-lg text-[#1C1C1C] leading-snug">{course.title}</h1>
                              <p className="text-xs text-zinc-500 mt-1">
                                   {course.completedCount || 0} of {course.totalLessons || 0} lessons completed
                              </p>

                              {/* Progress bar */}
                              <div className="relative w-full h-5 rounded-full bg-zinc-200 overflow-hidden mt-3">
                                   <div
                                        className="h-full bg-official rounded-full transition-all duration-300"
                                        style={{ width: `${percent}%`, backgroundColor: "var(--color-official, #F7D10A)" }}
                                   />
                                   <span className="absolute inset-y-0 left-2.5 z-10 flex items-center text-[10px] font-bold text-[#1C1C1C]">
                                        {percent}%
                                   </span>
                              </div>
                         </div>

                         <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-0.5">
                              {lessons.length === 0 ? (
                                   <p className="text-xs text-zinc-400 py-4 text-center">No lessons in this course yet.</p>
                              ) : (
                                   lessons.map((lesson, idx) => {
                                        const isActive = activeLesson?._id === lesson._id;
                                        const isDone = completedSet.has(lesson._id);
                                        return (
                                             <button
                                                  key={lesson._id}
                                                  type="button"
                                                  onClick={() => setActiveLessonId(lesson._id)}
                                                  className={`w-full text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2.5 border transition cursor-pointer ${
                                                       isActive
                                                            ? "bg-[#FFF4CC] border-[#F7C600] text-[#1C1C1C] font-bold"
                                                            : "bg-transparent border-transparent text-zinc-700 hover:bg-[#F7F6F2] font-medium"
                                                  }`}
                                             >
                                                  <div className="min-w-0 flex-1">
                                                       <p className="text-xs sm:text-sm truncate">
                                                            {idx + 1}. {lesson.title}
                                                       </p>
                                                       {lesson.duration && (
                                                            <p className="text-[10px] text-zinc-500 flex items-center gap-1 mt-0.5">
                                                                 <Clock className="w-2.5 h-2.5" /> {lesson.duration}
                                                            </p>
                                                       )}
                                                  </div>
                                                  <span
                                                       className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                                                            isDone
                                                                 ? "bg-emerald-600 border-emerald-600 text-white"
                                                                 : "border-zinc-300 text-transparent"
                                                       }`}
                                                       style={isDone ? { backgroundColor: "#059669", borderColor: "#059669" } : undefined}
                                                  >
                                                       <Check className="w-3 h-3" />
                                                  </span>
                                             </button>
                                        );
                                   })
                              )}
                         </div>
                    </aside>

                    {/* RIGHT MAIN PLAYER PANEL */}
                    <section className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-5 shadow-xs space-y-4 sm:space-y-5">
                         {!activeLesson ? (
                              <div className="py-20 text-center text-zinc-500 text-sm">
                                   No lessons available in this course yet.
                              </div>
                         ) : (
                              <>
                                   <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div className="min-w-0">
                                             <span className="text-[11px] font-bold uppercase tracking-wider text-[#f36600]">
                                                  Lesson {activeIndex + 1} of {lessons.length}
                                             </span>
                                             <h2 className="text-lg sm:text-xl font-bold text-[#1C1C1C] mt-0.5">
                                                  {activeLesson.title}
                                             </h2>
                                        </div>

                                        <button
                                             type="button"
                                             onClick={() => handleToggleComplete(activeLesson._id, "toggle")}
                                             disabled={toggling}
                                             title={isCurrentCompleted ? "Mark as incomplete" : "Mark as completed"}
                                             className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition cursor-pointer disabled:opacity-60 ${
                                                  isCurrentCompleted
                                                       ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                                                       : "bg-[#F7F6F2] border-zinc-300 text-[#1C1C1C] hover:border-emerald-600"
                                             }`}
                                        >
                                             <CheckCircle2
                                                  className={`w-4 h-4 ${
                                                       isCurrentCompleted ? "text-emerald-600" : "text-zinc-400"
                                                  }`}
                                             />
                                             <span>{isCurrentCompleted ? "Completed" : "Mark Complete"}</span>
                                        </button>
                                   </div>

                                   <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-zinc-200">
                                        {ytVideoId ? (
                                             <iframe
                                                  key={ytVideoId}
                                                  src={`https://www.youtube-nocookie.com/embed/${ytVideoId}?rel=0&modestbranding=1`}
                                                  title={activeLesson.title}
                                                  className="w-full h-full border-0"
                                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                                  referrerPolicy="strict-origin-when-cross-origin"
                                                  allowFullScreen
                                             />
                                        ) : (
                                             <div className="w-full h-full flex flex-col items-center justify-center text-white/70 gap-2 p-6 text-center">
                                                  <PlayCircle className="w-12 h-12" />
                                                  <p className="text-sm">Video link unavailable for this lesson.</p>
                                             </div>
                                        )}
                                   </div>

                                   {activeLesson.description && (
                                        <div className="bg-[#F7F6F2] rounded-xl p-4 border border-zinc-200/80">
                                             <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                                                  Lesson Overview
                                             </h3>
                                             <p className="text-sm text-zinc-700 whitespace-pre-line leading-relaxed">
                                                  {activeLesson.description}
                                             </p>
                                        </div>
                                   )}

                                   <div className={`flex flex-wrap items-center gap-3 pt-4 border-t border-zinc-100 ${lessons.length > 1 ? "justify-between" : "justify-end"}`}>
                                        {lessons.length > 1 && (
                                             <button
                                                  type="button"
                                                  disabled={activeIndex === 0}
                                                  onClick={() => setActiveLessonId(lessons[activeIndex - 1]._id)}
                                                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-zinc-200 text-xs font-bold text-[#1C1C1C] hover:bg-zinc-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                                             >
                                                  <ChevronLeft className="w-4 h-4" /> Previous Lesson
                                             </button>
                                        )}

                                        {activeIndex < lessons.length - 1 ? (
                                             <button
                                                  type="button"
                                                  onClick={handleCompleteAndNext}
                                                  disabled={toggling}
                                                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-official hover:bg-[#e5b800] text-[#1C1C1C] text-xs font-bold transition cursor-pointer"
                                                  style={{ backgroundColor: "var(--color-official, #F7D10A)" }}
                                             >
                                                  {isCurrentCompleted ? "Next Lesson" : "Complete & Next"}
                                                  <ChevronRight className="w-4 h-4" />
                                             </button>
                                        ) : (
                                             <button
                                                  type="button"
                                                  onClick={() => handleToggleComplete(activeLesson._id, "complete")}
                                                  disabled={isCurrentCompleted || toggling}
                                                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-official text-[#1C1C1C] text-xs font-bold disabled:opacity-75 cursor-pointer"
                                                  style={{ backgroundColor: "var(--color-official, #F7D10A)" }}
                                             >
                                                  <Check className="w-4 h-4" />
                                                  {isCurrentCompleted ? "Course Completed!" : "Finish Course"}
                                             </button>
                                        )}
                                   </div>
                              </>
                         )}
                    </section>
               </div>
          </div>
     );
}

export default function LmsCoursePlayerPage() {
     return (
          <Suspense
               fallback={
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
                         <div className="h-96 bg-white rounded-2xl border border-zinc-200 animate-pulse" />
                    </div>
               }
          >
               <LmsCoursePlayerContent />
          </Suspense>
     );
}
