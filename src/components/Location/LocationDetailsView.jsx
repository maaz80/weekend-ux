"use client";

import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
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
const MeetTheTrainer = dynamic(() => import("@/components/Course Details/MeetTheTrainer"));
import LocationCurriculumSection from "./LocationCurriculumSection";
import LocationKeyDetailsSection from "./LocationKeyDetailsSection";
import LocationEditorialSection from "./LocationEditorialSection";
import RelatedBlogs from "@/components/RelatedBlogs";
import FAQ from "@/components/FAQ";
// import Button from "@/components/ui/Button";
import MoreLocationLinks from "./MoreLocationLinks";

const WORD_LIMIT = 600;
const VOID_TAGS = new Set([
     "area", "base", "br", "col", "embed", "hr", "img",
     "input", "link", "meta", "param", "source", "track", "wbr",
]);
const INLINE_TAGS = new Set([
     "a", "abbr", "b", "bdi", "bdo", "cite", "code", "data",
     "del", "dfn", "em", "i", "ins", "kbd", "mark", "q",
     "s", "samp", "small", "span", "strong", "sub", "sup", "time", "u", "var",
]);
const VIEW_MORE_BUTTON_HTML =
     ' <button type="button" data-view-more="true" class="normal-case inline border-0 bg-transparent p-0 m-0 font-semibold text-official underline decoration-official/80 underline-offset-4 hover:opacity-80 cursor-pointer transition-opacity">View more</button>';

function buildTruncatedHtmlWithButton(html, wordLimit = WORD_LIMIT) {
     if (typeof html !== "string" || !html.trim()) {
          return { hasMore: false, previewHtml: "" };
     }

     const tagRegex = /<[^>]+>/g;
     const parts = [];
     let lastIndex = 0;
     let match;

     while ((match = tagRegex.exec(html)) !== null) {
          if (match.index > lastIndex) {
               parts.push({ type: "text", value: html.slice(lastIndex, match.index) });
          }
          parts.push({ type: "tag", value: match[0] });
          lastIndex = tagRegex.lastIndex;
     }
     if (lastIndex < html.length) {
          parts.push({ type: "text", value: html.slice(lastIndex) });
     }

     let wordCount = 0;
     let truncatedOutput = "";
     const openTagStack = [];
     let cutDone = false;
     let hasRemainingWords = false;

     for (let i = 0; i < parts.length; i++) {
          const part = parts[i];

          if (cutDone) {
               if (part.type === "text") {
                    const plain = part.value.replace(/&nbsp;/gi, " ").trim();
                    if (plain.length > 0) {
                         hasRemainingWords = true;
                         break;
                    }
               }
               continue;
          }

          if (part.type === "tag") {
               const tagStr = part.value;
               truncatedOutput += tagStr;

               if (!tagStr.startsWith("<!--") && !tagStr.startsWith("<!")) {
                    const closeMatch = /^<\/\s*([a-zA-Z0-9]+)/.exec(tagStr);
                    if (closeMatch) {
                         const closeName = closeMatch[1].toLowerCase();
                         for (let j = openTagStack.length - 1; j >= 0; j--) {
                              if (openTagStack[j] === closeName) {
                                   openTagStack.splice(j, 1);
                                   break;
                              }
                         }
                    } else if (!/\/>\s*$/.test(tagStr)) {
                         const openMatch = /^<\s*([a-zA-Z0-9]+)/.exec(tagStr);
                         if (openMatch) {
                              const tagName = openMatch[1].toLowerCase();
                              if (!VOID_TAGS.has(tagName)) {
                                   openTagStack.push(tagName);
                              }
                         }
                    }
               }
               continue;
          }

          const rawText = part.value;
          const segments = rawText.split(/((?:&nbsp;|\s)+)/i);
          let appended = "";

          for (let s = 0; s < segments.length; s++) {
               const seg = segments[s];
               if (!seg) continue;

               const isSpace = /^(?:&nbsp;|\s)+$/i.test(seg);
               if (isSpace) {
                    if (!cutDone) {
                         appended += seg;
                    }
                    continue;
               }

               if (cutDone) {
                    hasRemainingWords = true;
                    break;
               }

               wordCount += 1;
               appended += seg;
               if (wordCount === wordLimit) {
                    cutDone = true;
               }
          }

          if (cutDone) {
               truncatedOutput += `${appended.replace(/(?:&nbsp;|\s)+$/i, "")}...`;
          } else {
               truncatedOutput += appended;
          }
     }

     if (!cutDone || !hasRemainingWords) {
          return { hasMore: false, previewHtml: html };
     }

     // Close any inline tags so "View more" keeps clean styling outside links/bold, while staying inline inside the enclosing block
     while (openTagStack.length > 0 && INLINE_TAGS.has(openTagStack[openTagStack.length - 1])) {
          const inlineTag = openTagStack.pop();
          truncatedOutput += `</${inlineTag}>`;
     }

     truncatedOutput += VIEW_MORE_BUTTON_HTML;

     while (openTagStack.length > 0) {
          const remainingTag = openTagStack.pop();
          truncatedOutput += `</${remainingTag}>`;
     }

     return { hasMore: true, previewHtml: truncatedOutput };
}

export default function LocationDetailsView({
     data,
     trainerSection = null,
     curriculum = null,
     keyDetails = null,
     editorial = null,
}) {
     const heroTitle = data?.hero?.[0]?.heading || data?.hero?.[0]?.title || data?.title || "";
     const normalizedContent = typeof data?.content === "string"
          ? data.content.replace(/<(\/?)h1(\b[^>]*)>/gi, "<$1h2$2>")
          : "";

     const [isContentExpanded, setIsContentExpanded] = useState(false);
     const [expandHeight, setExpandHeight] = useState(null);
     const expandWrapperRef = useRef(null);
     const expandInnerRef = useRef(null);

     const { hasMore, previewHtml } = useMemo(
          () => buildTruncatedHtmlWithButton(normalizedContent, WORD_LIMIT),
          [normalizedContent]
     );

     const displayedContent = isContentExpanded || !hasMore ? normalizedContent : previewHtml;

     const handleExpandContent = () => {
          const wrapper = expandWrapperRef.current;
          if (!wrapper) {
               setIsContentExpanded(true);
               return;
          }
          const startHeight = wrapper.getBoundingClientRect().height;
          setExpandHeight(startHeight);
          setIsContentExpanded(true);

          requestAnimationFrame(() => {
               requestAnimationFrame(() => {
                    const inner = expandInnerRef.current;
                    if (!inner) {
                         setExpandHeight(null);
                         return;
                    }
                    const targetHeight = inner.getBoundingClientRect().height;
                    if (targetHeight <= startHeight + 1) {
                         setExpandHeight(null);
                    } else {
                         setExpandHeight(targetHeight);
                    }
               });
          });
     };

     const handleContentClick = (e) => {
          if (e.target instanceof Element && e.target.closest("[data-view-more='true']")) {
               handleExpandContent();
          }
     };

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
               {normalizedContent ? (
                    <div className="custom-width px-2.5 pt-8 pb-5 md:py-15 text-neutral font-urbanist min-h-60">
                         <div
                              ref={expandWrapperRef}
                              style={expandHeight !== null ? { height: `${expandHeight}px` } : undefined}
                              onTransitionEnd={(e) => {
                                   if (e.target === expandWrapperRef.current && e.propertyName === "height") {
                                        setExpandHeight(null);
                                   }
                              }}
                              className="overflow-hidden transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                         >
                              <div ref={expandInnerRef} className="flow-root">
                                   {data?.image?.imageurl && (
                                        <OptimizedImage
                                             src={data.image.imageurl}
                                             alt={data.image.alt || data.title || "Location view"}
                                             className="w-full md:w-[50%] h-60 md:h-90 object-cover rounded-xl md:float-right md:ml-8 md:mb-6 mb-5"
                                             sizes="(max-width: 768px) 100vw, 50vw"
                                        />
                                   )}
                                   <div
                                        onClick={handleContentClick}
                                        className="blog-content text-[#1C1C1C80] leading-7 text-[15px] md:text-[17px] text-left"
                                        dangerouslySetInnerHTML={{ __html: displayedContent }}
                                   />
                              </div>
                         </div>
                    </div>
               ) : null}

               {/* 4. WHY CHOOSE US (FROM HOME DATA) */}
               <HomeWhyChoose />

               {/* 5. PHILOSOPHY (FROM HOME DATA) */}
               {/* <HomePhilosophy /> */}

               {/* 6. TESTIMONIALS (FROM HOME DATA) */}
               <HomeTestimonials />

               {/* 6B. TRAINER CAROUSEL & TEMPLATE CARD (BELOW TESTIMONIALS) */}
               <MeetTheTrainer data={data} />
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
