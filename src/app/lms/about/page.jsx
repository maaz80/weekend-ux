"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
     Bookmark,
     BookOpen,
     Check,
     ChevronLeft,
     ChevronRight,
     Lock,
     Share2,
     Tag,
     Users,
} from "lucide-react";
import { fetchLmsAbout } from "@/utils/lmsApi";
import OptimizedImage from "@/components/ui/OptimizedImage";

const getInitials = (name = "W") =>
     String(name || "W")
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase())
          .join("") || "W";

export default function LmsAboutPage() {
     const [about, setAbout] = useState(null);
     const [stats, setStats] = useState({
          totalMembers: 0,
          adminsCount: 0,
          onlineCount: 1,
          totalCourses: 0,
     });
     const [previewAvatars, setPreviewAvatars] = useState([]);
     const [activeSlide, setActiveSlide] = useState(0);
     const [loading, setLoading] = useState(true);
     const [error, setError] = useState("");
     const [copied, setCopied] = useState(false);

     useEffect(() => {
          let active = true;
          fetchLmsAbout()
               .then((data) => {
                    if (!active) return;
                    if (data.about) setAbout(data.about);
                    if (data.stats) setStats(data.stats);
                    if (Array.isArray(data.previewAvatars)) setPreviewAvatars(data.previewAvatars);
               })
               .catch((err) => {
                    if (active) setError(err.message || "Failed to load About details");
               })
               .finally(() => {
                    if (active) setLoading(false);
               });
          return () => {
               active = false;
          };
     }, []);

     const slides = Array.isArray(about?.galleryImages) ? about.galleryImages : [];
     const safeSlideIndex = slides.length > 0 ? Math.min(activeSlide, slides.length - 1) : 0;
     const currentSlideUrl = slides[safeSlideIndex] || "";

     const handleCopyLink = async () => {
          try {
               await navigator.clipboard.writeText(window.location.href);
               setCopied(true);
               setTimeout(() => setCopied(false), 2000);
          } catch {
               // Ignore clipboard errors in restricted browsers
          }
     };

     const renderDescription = (text = "") => {
          const lines = String(text || "").split("\n");
          return lines.map((rawLine, idx) => {
               const line = rawLine.trim();
               if (!line) {
                    return <div key={idx} className="h-3" />;
               }

               if (line.startsWith("→") || line.startsWith("->") || line.startsWith("•")) {
                    const cleanLine = line.replace(/^(?:→|->|•)\s*/, "");
                    return (
                         <div key={idx} className="flex items-start gap-2.5 text-sm sm:text-[15px] text-zinc-700 leading-relaxed">
                              <span className="text-[#f36600] font-bold shrink-0 mt-0.5">→</span>
                              <span>{cleanLine}</span>
                         </div>
                    );
               }

               return (
                    <p key={idx} className="text-sm sm:text-[15px] text-zinc-700 leading-relaxed">
                         {line}
                    </p>
               );
          });
     };

     return (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
               {error && (
                    <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-medium">
                         {error}
                    </div>
               )}

               <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-4 sm:gap-6 items-start">
                    {/* LEFT / MAIN ABOUT SHOWCASE */}
                    <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-4 sm:p-6 lg:p-7 space-y-5 min-w-0">
                         {loading ? (
                              <div className="space-y-4 animate-pulse">
                                   <div className="h-7 w-48 bg-zinc-200 rounded" />
                                   <div className="aspect-video w-full bg-zinc-200 rounded-2xl" />
                                   <div className="flex gap-2.5">
                                        {[1, 2, 3].map((n) => (
                                             <div key={n} className="w-24 h-16 bg-zinc-100 rounded-xl" />
                                        ))}
                                   </div>
                                   <div className="h-4 w-3/4 bg-zinc-100 rounded" />
                                   <div className="h-24 w-full bg-zinc-100 rounded" />
                              </div>
                         ) : (
                              <>
                                   {/* Title & Action */}
                                   <div className="flex items-center justify-between gap-3">
                                        <h1 className="font-Oswald text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
                                             {about?.title || "Weekend UX Hub"}
                                        </h1>

                                        <button
                                             type="button"
                                             onClick={handleCopyLink}
                                             className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-200 bg-[#F7F6F2] hover:border-[#F7C600] hover:bg-white text-xs font-bold text-[#1C1C1C] transition cursor-pointer shrink-0"
                                        >
                                             {copied ? (
                                                  <>
                                                       <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                       <span>Copied</span>
                                                  </>
                                             ) : (
                                                  <>
                                                       <Share2 className="w-3.5 h-3.5" />
                                                       <span>Share</span>
                                                  </>
                                             )}
                                        </button>
                                   </div>

                                   {/* Gallery Showcase */}
                                   <div className="space-y-3">
                                        {currentSlideUrl ? (
                                             <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-[#1C1C1C] border border-zinc-200">
                                                  <OptimizedImage
                                                       src={currentSlideUrl}
                                                       alt={`${about?.title || "Weekend UX"} slide ${safeSlideIndex + 1}`}
                                                       width={960}
                                                       height={540}
                                                       crop="limit"
                                                       objectFit="cover"
                                                       sizes="(max-width: 1024px) 100vw, 800px"
                                                       className="w-full h-full object-cover"
                                                       priority={true}
                                                  />
                                                  {slides.length > 1 && (
                                                       <>
                                                            <button
                                                                 type="button"
                                                                 onClick={() =>
                                                                      setActiveSlide((prev) =>
                                                                           prev === 0 ? slides.length - 1 : prev - 1
                                                                      )
                                                                 }
                                                                 aria-label="Previous slide"
                                                                 className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/65 hover:bg-black text-white flex items-center justify-center transition cursor-pointer"
                                                            >
                                                                 <ChevronLeft className="w-5 h-5" />
                                                            </button>
                                                            <button
                                                                 type="button"
                                                                 onClick={() =>
                                                                      setActiveSlide((prev) => (prev + 1) % slides.length)
                                                                 }
                                                                 aria-label="Next slide"
                                                                 className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/65 hover:bg-black text-white flex items-center justify-center transition cursor-pointer"
                                                            >
                                                                 <ChevronRight className="w-5 h-5" />
                                                            </button>
                                                       </>
                                                  )}
                                             </div>
                                        ) : (
                                             <div
                                                  className="aspect-video w-full rounded-2xl overflow-hidden bg-[#1C1C1C] border border-zinc-200 p-6 sm:p-10 flex flex-col justify-center relative"
                                                  style={{
                                                       background:
                                                            "linear-gradient(135deg, #1C1C1C 0%, #2A2B30 55%, #1C1C1C 100%)",
                                                  }}
                                             >
                                                  <div
                                                       className="absolute -right-12 -top-12 w-56 h-56 rounded-full pointer-events-none"
                                                       style={{ backgroundColor: "rgba(247, 198, 0, 0.16)" }}
                                                  />
                                                  <span className="inline-flex w-fit items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#F7C600] text-[#1C1C1C] mb-3 relative z-10">
                                                       Weekend UX LMS
                                                  </span>
                                                  <p className="font-Oswald text-2xl sm:text-4xl font-bold text-white leading-tight max-w-lg relative z-10">
                                                       {about?.tagline || "Making UI/UX Learning Simple"}
                                                  </p>
                                             </div>
                                        )}

                                        {/* Thumbnail Strip */}
                                        {slides.length > 1 && (
                                             <div style={{ gap: "0.625rem" }} className="flex items-center overflow-x-auto hide-scrollbar pb-1">
                                                  {slides.map((imgUrl, idx) => {
                                                       const isSelected = idx === safeSlideIndex;
                                                       return (
                                                            <button
                                                                 key={`${imgUrl}-${idx}`}
                                                                 type="button"
                                                                 onClick={() => setActiveSlide(idx)}
                                                                 aria-label={`View slide ${idx + 1}`}
                                                                 style={{ width: "6rem", height: "4rem" }}
                                                                 className={`w-24 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition cursor-pointer ${
                                                                      isSelected
                                                                           ? "border-[#F7C600] ring-2 ring-[#F7C600]/30"
                                                                           : "border-zinc-200 opacity-70 hover:opacity-100"
                                                                 }`}
                                                            >
                                                                 <OptimizedImage
                                                                      src={imgUrl}
                                                                      alt={`Thumbnail ${idx + 1}`}
                                                                      width={192}
                                                                      height={128}
                                                                      crop="limit"
                                                                      objectFit="cover"
                                                                      sizes="96px"
                                                                      className="w-full h-full object-cover"
                                                                 />
                                                            </button>
                                                       );
                                                  })}
                                             </div>
                                        )}
                                   </div>

                                   {/* Meta Strip (Access, Members, Price, Host) */}
                                   <div
                                        style={{ columnGap: "1.5rem", rowGap: "0.625rem" }}
                                        className="flex flex-wrap items-center py-3.5 border-y border-zinc-100 text-xs sm:text-sm font-semibold text-[#1C1C1C]"
                                   >
                                        <span className="inline-flex items-center gap-2">
                                             <Lock className="w-4 h-4 text-zinc-500" />
                                             <span>{about?.accessLabel || "Private"}</span>
                                        </span>

                                        <span className="inline-flex items-center gap-2">
                                             <Users className="w-4 h-4 text-zinc-500" />
                                             <span>{stats.totalMembers} members</span>
                                        </span>

                                        <span className="inline-flex items-center gap-2">
                                             <Tag className="w-4 h-4 text-zinc-500" />
                                             <span>{about?.priceLabel || "Included with Course"}</span>
                                        </span>

                                        <span className="inline-flex items-center gap-2">
                                             <span className="w-6 h-6 rounded-full bg-[#1C1C1C] text-[#F7C600] text-[10px] font-bold inline-flex items-center justify-center">
                                                  {getInitials(about?.ownerName)}
                                             </span>
                                             <span>By {about?.ownerName || "Weekend UX Team"}</span>
                                        </span>
                                   </div>

                                   {/* About Body Content */}
                                   <div className="space-y-1.5 pt-1">
                                        {renderDescription(about?.description)}
                                   </div>
                              </>
                         )}
                    </div>

                    {/* RIGHT HUB INFO SIDEBAR */}
                    <aside className="space-y-4 lg:sticky lg:top-32">
                         <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs">
                              {slides[0] ? (
                                   <div className="relative aspect-video bg-[#1C1C1C] overflow-hidden">
                                        <OptimizedImage
                                             src={slides[0]}
                                             alt={about?.title || "Weekend UX Hub"}
                                             width={620}
                                             height={348}
                                             crop="limit"
                                             objectFit="cover"
                                             sizes="310px"
                                             className="w-full h-full object-cover"
                                        />
                                        <span className="absolute top-2.5 left-2.5 inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F7C600] text-[#1C1C1C]">
                                             Weekend UX LMS
                                        </span>
                                   </div>
                              ) : (
                                   <div
                                        className="bg-[#1C1C1C] p-4 sm:p-5 flex flex-col gap-2.5 relative overflow-hidden"
                                        style={{
                                             background: "linear-gradient(135deg, #1C1C1C 0%, #2A2B30 55%, #1C1C1C 100%)",
                                        }}
                                   >
                                        <div
                                             className="absolute -right-6 -top-6 w-24 h-24 rounded-full pointer-events-none"
                                             style={{ backgroundColor: "rgba(247, 198, 0, 0.2)" }}
                                        />
                                        <span className="inline-flex w-fit items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F7C600] text-[#1C1C1C] relative z-10">
                                             Weekend UX LMS
                                        </span>
                                        <p className="font-Oswald text-lg font-bold text-white leading-tight relative z-10">
                                             {about?.tagline || "Making UI/UX Learning Simple"}
                                        </p>
                                   </div>
                              )}

                              <div className="p-4 sm:p-5 space-y-4">
                                   <div>
                                        <h3 className="text-base font-bold text-[#1C1C1C]">
                                             {about?.title || "Weekend UX Hub"}
                                        </h3>
                                        <p className="text-xs text-zinc-500 mt-1">
                                             {about?.tagline || "Making UI/UX Learning Simple"}
                                        </p>
                                   </div>

                                   <div className="grid grid-cols-3 gap-2 py-3 border-y border-zinc-100 text-center">
                                        <div>
                                             <p className="text-base font-bold text-[#1C1C1C]">{stats.totalMembers}</p>
                                             <p className="text-[11px] text-zinc-500">Members</p>
                                        </div>
                                        <div>
                                             <p className="text-base font-bold text-emerald-600">{stats.onlineCount}</p>
                                             <p className="text-[11px] text-zinc-500">Online</p>
                                        </div>
                                        <div>
                                             <p className="text-base font-bold text-[#f36600]">{stats.totalCourses}</p>
                                             <p className="text-[11px] text-zinc-500 flex items-center justify-center gap-1">
                                                  <BookOpen className="w-3 h-3" /> Courses
                                             </p>
                                        </div>
                                   </div>

                                   {previewAvatars.length > 0 && (
                                        <div className="flex items-center justify-between gap-2">
                                             <div className="flex items-center -space-x-2">
                                                  {previewAvatars.map((m) => (
                                                       <div
                                                            key={m._id}
                                                            title={m.name}
                                                            className="w-8 h-8 rounded-full bg-[#F7C600] text-[#1C1C1C] border-2 border-white text-[10px] font-bold flex items-center justify-center"
                                                       >
                                                            {getInitials(m.name)}
                                                       </div>
                                                  ))}
                                             </div>
                                             <Link
                                                  href="/lms/members"
                                                  className="text-[11px] font-bold text-[#f36600] hover:underline"
                                             >
                                                  View Members →
                                             </Link>
                                        </div>
                                   )}

                                   <Link
                                        href="/lms/classroom"
                                        className="w-full h-10 rounded-xl bg-[#F7C600] hover:bg-[#e5b800] text-[#1C1C1C] text-xs font-bold flex items-center justify-center gap-2 transition"
                                   >
                                        <Bookmark className="w-4 h-4" />
                                        Open Classroom Courses
                                   </Link>
                              </div>
                         </div>
                    </aside>
               </div>
          </div>
     );
}
