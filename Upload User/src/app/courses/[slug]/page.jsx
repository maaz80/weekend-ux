import { cache } from "react";
import CourseDetailsView from "@/components/Course Details/Details";
import FAQ from "@/components/FAQ";
import Testimonials from "@/components/Home/Testimonials/Testimonials";
import WhyChooseUs from "@/components/Course Details/WhyChooseUs";
import ReadyToStartJourney from "@/components/Course Details/ReadyToStartJourney";
import RelatedCourses from "@/components/Course Details/RelatedCourses";
import RelatedBlogs from "@/components/RelatedBlogs";
import Image from "next/image";
import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";
import Courses from "@/models/Courses";
import connectDB from "@/config/db";
import { generatePageMetadata, getPageSEOData } from "@/utils/seo";
import { buildCanonicalUrl, getSiteUrl } from "@/utils/siteUrl";
import SchemaRenderer from "@/components/SchemaRenderer";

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

     const heroTitle = data.title && data.title.trim()
          ? data.title.trim()
          : "Advance Certificate in AI for UI UX";

     return (
          <div className="min-h-screen bg-neutral text-white font-Barlow flex flex-col relative">
               <link rel="preload" as="image" href="/images/weekend-ux-course-details-hero-bg.webp" fetchPriority="high" />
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

               <CourseDetailsView data={data} />
               <Testimonials />
               <WhyChooseUs data={data} />
               <ReadyToStartJourney data={data} />
               <RelatedCourses currentSlug={slug} />
               <RelatedBlogs />
               <FAQ faqData={(data?.faq?.items && data.faq.items.length > 0) ? {
                    faq: data.faq.items,
                    title: data.faq.title && data.faq.title.trim() ? data.faq.title.trim() : "FAQ",
                    startheading: data.faq.startheading && data.faq.startheading.trim() ? data.faq.startheading.trim() : "Course",
                    midheading: data.faq.midheading && data.faq.midheading.trim() ? data.faq.midheading.trim() : "FAQ",
                    endheading: data.faq.endheading && data.faq.endheading.trim() ? data.faq.endheading.trim() : "",
                    description: data.faq.description && data.faq.description.trim() ? data.faq.description.trim() : ""
               } : null} />
          </div>
     );
}
