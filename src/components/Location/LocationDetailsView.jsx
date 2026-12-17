"use client";

import OptimizedImage from "@/components/ui/OptimizedImage";
import Breadcrumb from "@/components/Breadcrumb";
import LocationHero from "./LocationHero";
import LocationHighlightsStrip from "./LocationHighlightsStrip";
// import HomeFeature from "@/components/Home/Features/Feature";
// import Link from "next/link";
import HomeWhyChoose from "@/components/Home/Details/Details";
// import HomePhilosophy from "@/components/Home/Philosophy/Philosophy";
import HomeTestimonials from "@/components/Home/Testimonials/Testimonials";
import LocationTrainerSection from "./LocationTrainerSection";
import LocationCurriculumSection from "./LocationCurriculumSection";
import LocationKeyDetailsSection from "./LocationKeyDetailsSection";
import LocationEditorialSection from "./LocationEditorialSection";
import RelatedBlogs from "@/components/RelatedBlogs";
import FAQ from "@/components/FAQ";
// import Button from "@/components/ui/Button";
import MoreLocationLinks from "./MoreLocationLinks";

export default function LocationDetailsView({
     data,
     trainerSection = null,
     curriculum = null,
     keyDetails = null,
     editorial = null,
}) {
     const heroTitle = data?.hero?.[0]?.heading || data?.hero?.[0]?.title || data?.title || "";

     return (
          <main className="min-h-screen bg-white text-neutral font-urbanist">
               {/* 1. HERO SECTION */}
               <div className="bg-[#0B0B0D] text-white font-urbanist flex flex-col relative">
                    <Breadcrumb />
                    <LocationHero data={data} heroTitle={heroTitle} />
               </div>

               {/* 2. THREE INFO CARDS STRIP BELOW HERO */}
               <LocationHighlightsStrip data={data} />

               {/* 2. FEATURES STRIP (FROM HOME DATA) */}
               {/* <HomeFeature /> */}

               {/* 3. CONTENT SECTION (DYNAMIC EDITOR CONTENT + IMAGE WITH FLOAT WRAPPING) */}
               {data?.content ? (
                    <div className="custom-width px-2.5 pt-8 pb-5 md:py-15 text-neutral font-urbanist min-h-60 overflow-hidden">
                         {data?.image?.imageurl && (
                              <OptimizedImage
                                   src={data.image.imageurl}
                                   alt={data.image.alt || data.title || "Location view"}
                                   className="w-full md:w-[50%] h-60 md:h-90 object-cover rounded-xl md:float-right md:ml-8 md:mb-6 mb-5"
                                   sizes="(max-width: 768px) 100vw, 50vw"
                              />
                         )}
                         <div
                              className="blog-content text-[#1C1C1C80] leading-7 text-[15px] md:text-[17px] text-left"
                              dangerouslySetInnerHTML={{ __html: data.content }}
                         />
                    </div>
               ) : null}

               {/* 4. WHY CHOOSE US (FROM HOME DATA) */}
               <HomeWhyChoose />

               {/* 5. PHILOSOPHY (FROM HOME DATA) */}
               {/* <HomePhilosophy /> */}

               {/* 6. TESTIMONIALS (FROM HOME DATA) */}
               <HomeTestimonials />

               {/* 6B. TRAINER TEMPLATE CARD (BELOW TESTIMONIALS) */}
               <LocationTrainerSection trainerSection={trainerSection} />

               {/* 6C. CURRICULUM SECTION (AFTER TRAINER, ABOVE KEY DETAILS) */}
               <LocationCurriculumSection curriculum={curriculum} />

               {/* 6D. KEY DETAILS TEMPLATE CARD (BELOW CURRICULUM) */}
               <LocationKeyDetailsSection keyDetails={keyDetails} />

               {/* 7. RELATED BLOGS */}
               <RelatedBlogs data={data?.relatedBlogs} />

               {/* 8. FAQ (FROM HOME DATA OR LOCATION-SPECIFIC FAQ) */}
               <FAQ faqData={(data?.faq?.items && data.faq.items.length > 0) ? {
                    faq: data.faq.items,
                    title: data.faq.title && data.faq.title.trim() ? data.faq.title.trim() : "FAQ",
                    startheading: data.faq.startheading && data.faq.startheading.trim() ? data.faq.startheading.trim() : "Location",
                    midheading: data.faq.midheading && data.faq.midheading.trim() ? data.faq.midheading.trim() : "FAQ",
                    endheading: data.faq.endheading && data.faq.endheading.trim() ? data.faq.endheading.trim() : "",
                    description: data.faq.description && data.faq.description.trim() ? data.faq.description.trim() : "",
               } : null} bottomPadding="pb-0 md:pb-0" />

               {/* 9. MORE LOCATION COURSE LINKS */}
               <MoreLocationLinks currentSlug={data?.hero?.[0]?.slug || data?.slug} />

               {/* 10. WRITTEN BY & REVIEWED BY CREDITS */}
               <LocationEditorialSection editorial={editorial} />
          </main>
     );
}
