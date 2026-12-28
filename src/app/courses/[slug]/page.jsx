import { cache } from "react";
import dynamic from "next/dynamic";
import CourseDetailsView from "@/components/Course Details/Details";
import WhyChooseUs from "@/components/Course Details/WhyChooseUs";
import Image from "next/image";
import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";
import Courses from "@/models/Courses";
import CourseTrainer from "@/models/CourseTrainer";
import CourseTrainerConfig from "@/models/CourseTrainerConfig";
import CourseKeyDetails from "@/models/CourseKeyDetails";
import CourseEditorial from "@/models/CourseEditorial";
import connectDB from "@/config/db";
import { generatePageMetadata, getPageSEOData } from "@/utils/seo";
import { buildCanonicalUrl, getSiteUrl } from "@/utils/siteUrl";
import SchemaRenderer from "@/components/SchemaRenderer";

// Code-split below-the-fold client sections while keeping full SSR HTML intact
const FAQ = dynamic(() => import("@/components/FAQ"));
const Testimonials = dynamic(() => import("@/components/Home/Testimonials/Testimonials"));
const ReadyToStartJourney = dynamic(() => import("@/components/Course Details/ReadyToStartJourney"));
const RelatedCourses = dynamic(() => import("@/components/Course Details/RelatedCourses"));
const RelatedBlogs = dynamic(() => import("@/components/RelatedBlogs"));
const LocationEditorialSection = dynamic(() => import("@/components/Location/LocationEditorialSection"));

export const dynamicParams = true;

const staticCourseSlugs = [
     "figma-professional-training",
     "web-development-course",
     "advance-certificate-ui-ux",
     "interaction-design-masterclass",
     "ai-product-design",
     "generative-ai-ux-creators",
     "product-design-foundations",
     "service-blueprinting",
     "midjourney-figma",
     "visual-communication",
     "webflow-responsive",
     "advanced-post-production",
     "after-effects-animation",
     "micro-interactions-workshop"
];

export async function generateStaticParams() {
     const slugsSet = new Set(staticCourseSlugs);
     try {
          await connectDB();
          const coursesPage = await Courses.findOne().select("course.slug course.enabled").lean();
          const dbSlugs = coursesPage?.course
               ?.filter((course) => course?.enabled !== false)
               ?.map((course) => course?.slug)
               .filter(Boolean) || [];
          dbSlugs.forEach((s) => slugsSet.add(s));
     } catch (error) {
          console.error("Error generating course static params:", error);
     }
     return Array.from(slugsSet).map((slug) => ({ slug }));
}

// Fetch only course data
const getCourseData = cache(async (slug) => {
     try {
          await connectDB();
          const coursesPage = await Courses.findOne().lean();
          if (coursesPage && Array.isArray(coursesPage.course) && coursesPage.course.length > 0) {
               // If the requested slug/id matches a disabled course, return null (404)
               const exactMatch = coursesPage.course.find(c => c.slug === slug || (c._id && c._id.toString() === slug));
               if (exactMatch && exactMatch.enabled === false) {
                    return null;
               }

               const enabledCourses = coursesPage.course.filter(c => c?.enabled !== false);
               if (enabledCourses.length === 0) {
                    return null;
               }

               // 1. Exact match by slug or _id
               let course = enabledCourses.find(c => c.slug === slug || (c._id && c._id.toString() === slug));

               // 2. Loose match by slug substring or title
               if (!course && slug) {
                    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9]/g, "");
                    course = enabledCourses.find(c => {
                         const cSlug = (c.slug || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                         const cTitle = (c.title || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                         return (cSlug && (cSlug.includes(cleanSlug) || cleanSlug.includes(cSlug))) ||
                              (cTitle && (cTitle.includes(cleanSlug) || cleanSlug.includes(cTitle)));
                    });
               }

               // 3. Fallback to first enabled course in database instead of 404
               if (!course) {
                    course = enabledCourses[0];
               }

               if (course) {
                    const resObj = JSON.parse(JSON.stringify(course));
                    if (coursesPage.caseStudies && coursesPage.caseStudies.items && coursesPage.caseStudies.items.length > 0) {
                         resObj.caseStudies = JSON.parse(JSON.stringify(coursesPage.caseStudies));
                    }
                    if (coursesPage.careerDomains && coursesPage.careerDomains.items && coursesPage.careerDomains.items.length > 0) {
                         resObj.careerDomains = JSON.parse(JSON.stringify(coursesPage.careerDomains));
                    }
                    return resObj;
               }
          }
     } catch (error) {
          console.error("Error in getCourseData fetching database:", error);
     }
     return null;
});

export async function generateMetadata({ params }) {
     const { slug } = await params;
     const data = await getCourseData(slug);
     if (!data) {
          return generatePageMetadata("not-found", "Page Not Found - Weekend UX", "The page you are looking for does not exist.", `/courses/${slug}`);
     }

     const title = data.seotitle || data.title || "Course";
     const description = data.seodescription || data.overview;
     const imageUrl = data.image || "";
     const baseUrl = getSiteUrl();
     const pageUrl = buildCanonicalUrl(`/courses/${slug}`);
     const finalImageUrl = imageUrl || `${baseUrl}/images/weekend-ux-blogs-hero-bg.webp`;

     return {
          title,
          description,
          alternates: {
               canonical: pageUrl,
          },
          openGraph: {
               title,
               description,
               url: pageUrl,
               type: "article",
               images: [
                    {
                         url: finalImageUrl,
                         alt: title,
                    }
               ],
          },
          twitter: {
               card: "summary_large_image",
               title,
               description,
               images: [finalImageUrl],
          },
     };
}

import CourseHero from "@/components/Course Details/CourseHero";
import SocialProofBar from "@/components/Course Details/SocialProofBar";

const EXPLICIT_NONE_TEMPLATE = "__none__";
const isValidTemplateObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(String(id || "").trim());

const applyCoursePlaceholders = (text, courseTitle) => {
     if (typeof text !== "string") return text;
     return text
          .replace(/\{course\}/gi, courseTitle || "")
          .replace(/\s+in\s+\{city\}/gi, "")
          .replace(/\{city\}/gi, "")
          .replace(/\s{2,}/g, " ")
          .trim();
};

const getFallbackCourseTemplateIds = cache(async () => {
     try {
          await connectDB();
          const [coursesDoc, trainers, keyDetailsList, editorials] = await Promise.all([
               Courses.findOne()
                    .select("course.trainerTemplateId course.keyDetailsTemplateId course.editorialTemplateId course.enabled")
                    .lean(),
               CourseTrainer.find().select("_id").lean(),
               CourseKeyDetails.find().select("_id").lean(),
               CourseEditorial.find().select("_id").lean(),
          ]);

          const validSets = {
               trainerTemplateId: new Set((trainers || []).map((doc) => String(doc._id))),
               keyDetailsTemplateId: new Set((keyDetailsList || []).map((doc) => String(doc._id))),
               editorialTemplateId: new Set((editorials || []).map((doc) => String(doc._id))),
          };

          const usageCounts = {
               trainerTemplateId: new Map(),
               keyDetailsTemplateId: new Map(),
               editorialTemplateId: new Map(),
          };

          for (const courseItem of coursesDoc?.course || []) {
               if (courseItem?.enabled === false) continue;
               for (const field of Object.keys(validSets)) {
                    const val = String(courseItem?.[field] || "").trim();
                    if (val && val !== EXPLICIT_NONE_TEMPLATE && validSets[field].has(val)) {
                         usageCounts[field].set(val, (usageCounts[field].get(val) || 0) + 1);
                    }
               }
          }

          const resolved = {};
          for (const field of Object.keys(usageCounts)) {
               let bestId = "";
               let bestCount = 0;
               for (const [tplId, count] of usageCounts[field].entries()) {
                    if (count > bestCount) {
                         bestCount = count;
                         bestId = tplId;
                    }
               }
               resolved[field] = bestId;
          }
          return resolved;
     } catch (error) {
          console.error("Error resolving fallback course templates:", error);
          return {};
     }
});

const resolveTemplateId = (rawValue, fallbackId) => {
     const trimmed = String(rawValue || "").trim();
     if (trimmed === EXPLICIT_NONE_TEMPLATE) return "";
     if (isValidTemplateObjectId(trimmed)) return trimmed;
     return fallbackId || "";
};

const getCourseTrainerSection = cache(async (trainerTemplateId) => {
     if (!isValidTemplateObjectId(trainerTemplateId)) {
          return null;
     }
     try {
          await connectDB();
          const [trainer, config] = await Promise.all([
               CourseTrainer.findById(trainerTemplateId).lean(),
               CourseTrainerConfig.findOne().lean(),
          ]);
          if (!trainer) return null;
          return JSON.parse(JSON.stringify({
               heading: config?.heading || "Meet Your Trainer",
               subheading: config?.subheading || "",
               trainer,
          }));
     } catch (error) {
          console.error("Error fetching course trainer section:", error);
          return null;
     }
});

const getCourseKeyDetailsSection = cache(async (keyDetailsTemplateId, courseTitle) => {
     if (!isValidTemplateObjectId(keyDetailsTemplateId)) {
          return null;
     }
     try {
          await connectDB();
          const tpl = await CourseKeyDetails.findById(keyDetailsTemplateId).lean();
          if (!tpl) return null;
          const serialized = JSON.parse(JSON.stringify(tpl));
          serialized.heading = applyCoursePlaceholders(serialized.heading, courseTitle);
          serialized.description = applyCoursePlaceholders(serialized.description, courseTitle);
          return serialized;
     } catch (error) {
          console.error("Error fetching course key details section:", error);
          return null;
     }
});

const getCourseEditorialSection = cache(async (editorialTemplateId) => {
     if (!isValidTemplateObjectId(editorialTemplateId)) {
          return null;
     }
     try {
          await connectDB();
          const tpl = await CourseEditorial.findById(editorialTemplateId).lean();
          if (!tpl) return null;
          return JSON.parse(JSON.stringify(tpl));
     } catch (error) {
          console.error("Error fetching course editorial section:", error);
          return null;
     }
});

export default async function CourseSlugPage({ params }) {
     const { slug } = await params;
     const data = await getCourseData(slug);

     if (!data) {
          const seo = await getPageSEOData("not-found");
          const displayTitle = seo?.title || "Page Not Found";
          const displayDesc = seo?.description || "The link you followed may be broken, or the page may have been removed.";

          return (
               <div className="min-h-screen bg-neutral text-white flex flex-col items-center justify-center font-Barlow px-4 text-center">
                    <h1 className="text-6xl font-bold font-Oswald text-official mb-4">404</h1>
                    <h2 className="text-2xl font-semibold mb-2">{displayTitle}</h2>
                    <p className="text-zinc-400 max-w-md mb-6">
                         {displayDesc}
                    </p>
                    <Link href="/" className="px-6 py-3 bg-official text-neutral rounded-lg font-bold hover:opacity-90 transition-all">
                         Go to Homepage
                    </Link>
               </div>
          );
     }

     const needsTemplateFallback = [
          data?.trainerTemplateId,
          data?.keyDetailsTemplateId,
          data?.editorialTemplateId,
     ].some((val) => {
          const trimmed = String(val || "").trim();
          return trimmed !== EXPLICIT_NONE_TEMPLATE && !isValidTemplateObjectId(trimmed);
     });

     const fallbackIds = needsTemplateFallback ? await getFallbackCourseTemplateIds() : {};
     const effectiveTrainerId = resolveTemplateId(data?.trainerTemplateId, fallbackIds.trainerTemplateId);
     const effectiveKeyDetailsId = resolveTemplateId(data?.keyDetailsTemplateId, fallbackIds.keyDetailsTemplateId);
     const effectiveEditorialId = resolveTemplateId(data?.editorialTemplateId, fallbackIds.editorialTemplateId);

     const courseTitleForTemplates = data?.title || "";
     const [trainerSection, keyDetails, editorial] = await Promise.all([
          effectiveTrainerId ? getCourseTrainerSection(effectiveTrainerId) : Promise.resolve(null),
          effectiveKeyDetailsId ? getCourseKeyDetailsSection(effectiveKeyDetailsId, courseTitleForTemplates) : Promise.resolve(null),
          effectiveEditorialId ? getCourseEditorialSection(effectiveEditorialId) : Promise.resolve(null),
     ]);

     const heroTitle = data.title && data.title.trim()
          ? data.title.trim()
          : "Advance Certificate in AI for UI UX";

     return (
          <div className="min-h-screen bg-neutral text-white font-Barlow flex flex-col relative">
               <Breadcrumb />
               {/* Hero Header Section */}
               <CourseHero data={data} heroTitle={heroTitle} />
               {/* Social Proof Bar Section right below Hero */}
               <SocialProofBar items={data?.socialProof} />
               <SchemaRenderer schemas={data?.schemas} />

               {/* Server-rendered static JSON-LD fallback for No-JS/Control+U */}
               {data?.schemas && Array.isArray(data.schemas) && data.schemas.length > 0 ? (
                    data.schemas.map((schemaStr, idx) => {
                         if (!schemaStr || !schemaStr.trim()) return null;
                         try {
                              const cleanJson = JSON.stringify(JSON.parse(schemaStr));
                              return (
                                   <script
                                        key={idx}
                                        type="application/ld+json"
                                        dangerouslySetInnerHTML={{ __html: cleanJson }}
                                   />
                              );
                         } catch (e) {
                              return null;
                         }
                    })
               ) : (
                    <script
                         type="application/ld+json"
                         dangerouslySetInnerHTML={{
                              __html: JSON.stringify({
                                   "@context": "https://schema.org",
                                   "@type": "Course",
                                   "name": heroTitle,
                                   "description": data?.seodescription || `${heroTitle} by Weekend UX`,
                                   "provider": {
                                        "@type": "Organization",
                                        "name": "Weekend UX",
                                        "url": "https://www.weekendux.in/"
                                   },
                                   "aggregateRating": {
                                        "@type": "AggregateRating",
                                        "ratingValue": "4.9",
                                        "reviewCount": "520",
                                        "bestRating": "5",
                                        "worstRating": "1"
                                   }
                              })
                         }}
                    />
               )}

               <CourseDetailsView
                    data={data}
                    trainerSection={trainerSection}
                    keyDetails={keyDetails}
               />
               <Testimonials />
               <WhyChooseUs data={data} />
               <ReadyToStartJourney data={data} />
               <RelatedCourses currentSlug={slug} />
               <RelatedBlogs />
               <FAQ
                    faqData={(data?.faq?.items && data.faq.items.length > 0) ? {
                         faq: data.faq.items,
                         title: data.faq.title && data.faq.title.trim() ? data.faq.title.trim() : "FAQ",
                         startheading: data.faq.startheading && data.faq.startheading.trim() ? data.faq.startheading.trim() : "Course",
                         midheading: data.faq.midheading && data.faq.midheading.trim() ? data.faq.midheading.trim() : "FAQ",
                         endheading: data.faq.endheading && data.faq.endheading.trim() ? data.faq.endheading.trim() : "",
                         description: data.faq.description && data.faq.description.trim() ? data.faq.description.trim() : ""
                    } : null}
                    bottomPadding={editorial ? "pb-0 md:pb-0" : "pb-10 md:pb-14"}
               />
               <LocationEditorialSection editorial={editorial} />
          </div>
     );
}
