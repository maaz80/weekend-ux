"use client";

import React from "react";
import OptimizedImage from "@/components/ui/OptimizedImage";

export default function CourseCertification({ data }) {
     const courseName = data?.title || "UI/UX Design";
     
     const title = data?.certificationTitle || `${courseName} Course Certification`;
     const subtitle = data?.certificationSubtitle || `Master ${courseName} Skills & Earn Your Professional Certificate`;

     const defaultBullets = [
          `Industry-recognized ${courseName} certification awarded upon successful course completion.`,
          `Learn from certified ${courseName} trainers and industry experts through practical, hands-on training.`,
          "Gain real-world project experience designed to match current industry requirements.",
          "Receive dedicated career mentorship, interview preparation, and placement assistance."
     ];

     const bullets = (Array.isArray(data?.certificationBullets) && data.certificationBullets.length > 0)
          ? data.certificationBullets
          : defaultBullets;

     const imageSrc = data?.certificationImage || "/images/certification.webp";

     return (
          <section id="course-certification" data-navbar-light="true" className="w-full bg-neutral py-10 sm:py-18 md:py-24 font-Barlow relative overflow-hidden text-white border-b border-zinc-800/80 px-2 ">
               {/* Background Decorative Abstract Triangles */}
               {/* <div className="absolute top-12 left-6 w-48 h-48 border-2 border-white/5 rounded-2xl rotate-12 pointer-events-none hidden sm:block"></div>
               <div className="absolute bottom-10 right-10 w-64 h-64 border border-amber-500/10 rounded-full pointer-events-none hidden md:block"></div> */}

               {/* Soft Background Radial Glow */}
               {/* <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div> */}

               <div className="custom-width px-4 sm:px-6 lg:px-16 mx-auto relative z-10">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 lg:gap-15 items-center">

                         {/* Left Side: Student Image holding Certificate */}
                         <div className="md:col-span-1 w-full flex justify-center lg:justify-start relative">
                              
                              {/* Background Decorative Outline */}
                              <div className="absolute top-6 -left-6 w-32 h-32 border border-white/10 rounded-2xl rotate-45 pointer-events-none hidden sm:block"></div>

                              <div className="relative w-full max-w-91.25 rounded-2xl overflow-hidden   group hover:-translate-y-1 transition-all duration-300">
                                   
                                   {/* Student Photo */}
                                   <div className="aspect-square w-full relative overflow-hidden bg-linear-to-b from-transparent to-black/60">
                                        <OptimizedImage
                                             src={imageSrc}
                                             alt={title}
                                             width={800}
                                             height={800}
                                             objectFit="contain"
                                             className="w-full h-full object-contain group-hover:scale-103 transition-transform duration-500"
                                        />
                                   </div>

                                   {/* Bottom Glow Badge Overlay */}
                                   {/* <div className="absolute bottom-4 left-4 right-4 bg-zinc-950/80 backdrop-blur-md border border-white/15 rounded-2xl p-4 flex items-center justify-between text-left shadow-lg">
                                        <div>
                                             <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">OFFICIAL CERTIFICATE</p>
                                             <p className="text-sm font-semibold text-white truncate">{courseName} Graduate</p>
                                        </div>
                                        <div className="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                                             <DeltaIcon className="w-5 h-5 text-amber-400" />
                                        </div>
                                   </div> */}

                              </div>
                         </div>

                         {/* Right Side: Heading, Subtitle and Bullet Points */}
                         <div className="md:col-span-2 space-y-6 text-left min-w-0">

                              {/* Title */}
                              <h2 className="font-Oswald text-3xl sm:text-4xl md:text-5xl font-semibold text-official leading-tight">
                                   {title}
                              </h2>

                              {/* Subtitle */}
                              <p className="font-Barlow text-lg sm:text-xl md:text-2xl font-semibold text-white leading-snug">
                                   {subtitle}
                              </p>

                              {/* Bullets List */}
                              <div className="space-y-5 pt-4 border-t border-white/10">
                                   {bullets.map((bulletText, idx) => (
                                        <div key={idx} className="text-left min-w-0">
                                             <p style={{color:'#ffffff'}} className="font-Barlow para">
                                                  {bulletText}
                                             </p>
                                        </div>
                                   ))}
                              </div>

                         </div>

                    </div>
               </div>
          </section>
     );
}
