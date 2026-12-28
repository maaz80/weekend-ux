import { cache } from "react";
import BlogDetailsView from "./Details";
import BlogHero from "@/components/Blogs/BlogHero";
// import Testimonials from "@/components/Home/Testimonials/Testimonials";
import RelatedBlogs from "@/components/RelatedBlogs";
import Image from "next/image";
import Breadcrumb from "@/components/Breadcrumb";
import Blog from "@/models/Blog";
import connectDB from "@/config/db";
import { generatePageMetadata, getPageSEOData } from "@/utils/seo";
import { buildCanonicalUrl, getSiteUrl } from "@/utils/siteUrl";
import SchemaRenderer from "@/components/SchemaRenderer";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const dynamicParams = true;

const staticBlogSlugs = [
     "what-is-the-difference-between-ui-and-ux",
     "10-usability-heuristics-for-user-interface-design",
     "best-training-in-ui-ux-design-course"
];

export async function generateStaticParams() {
     const slugsSet = new Set(staticBlogSlugs);
     try {
          await connectDB();
          const blogPage = await Blog.findOne().select("blogs.slug").lean();
          const dbSlugs = blogPage?.blogs?.map((blog) => blog?.slug).filter(Boolean) || [];
          dbSlugs.forEach((s) => slugsSet.add(s));
     } catch (error) {
          console.error("Error generating blog static params:", error);
     }
     return Array.from(slugsSet).map((slug) => ({ slug }));
}

// Fetch only blog data
const getBlogData = cache(async (slug) => {
     try {
          await connectDB();
          const blogPage = await Blog.findOne().select("blogs authorTemplates reviewerTemplates").lean();
          if (blogPage) {
               const blog = blogPage.blogs.find(b => b.slug === slug);
               if (blog) {
                    const blogData = JSON.parse(JSON.stringify(blog));
                    if (!blogData.author?.avatar || !blogData.author?.linkedin) {
                         const authorName = blogData.author?.name?.trim().toLowerCase();
                         const matchingTemplate = blogPage.authorTemplates?.find(
                              (template) => {
                                   const templateName = template.name?.trim().toLowerCase();
                                   return (template.avatar || template.linkedin) && authorName && templateName &&
                                        (templateName === authorName ||
                                             templateName.startsWith(`${authorName} `) ||
                                             authorName.startsWith(`${templateName} `));
                              }
                         );
                         if (matchingTemplate) {
                              blogData.author = {
                                   ...blogData.author,
                                   avatar: blogData.author?.avatar || matchingTemplate.avatar || "",
                                   linkedin: blogData.author?.linkedin || matchingTemplate.linkedin || ""
                              };
                         }
                    }

                    const rawReviewer = blogData.reviewer || blogData.reviewedBy;
                    if (rawReviewer) {
                         blogData.reviewer = rawReviewer;
                    }
                    if (blogData.reviewer?.name && (!blogData.reviewer?.avatar || !blogData.reviewer?.profileLink || !blogData.reviewer?.linkedin)) {
                         const reviewerName = blogData.reviewer?.name?.trim().toLowerCase();
                         const matchingReviewerTemplate = blogPage.reviewerTemplates?.find(
                              (template) => {
                                   const templateName = template.name?.trim().toLowerCase();
                                   return (template.avatar || template.profileLink || template.linkedin) && reviewerName && templateName &&
                                        (templateName === reviewerName ||
                                             templateName.startsWith(`${reviewerName} `) ||
                                             reviewerName.startsWith(`${templateName} `));
                              }
                         );
                         if (matchingReviewerTemplate) {
                              blogData.reviewer = {
                                   ...blogData.reviewer,
                                   avatar: blogData.reviewer.avatar || matchingReviewerTemplate.avatar || "",
                                   linkedin: blogData.reviewer.linkedin || matchingReviewerTemplate.linkedin || "",
                                   profileLink: blogData.reviewer.profileLink || matchingReviewerTemplate.profileLink || ""
                              };
                         }
                    }

                    return blogData;
               }
          }
     } catch (error) {
          console.error("Error in getBlogData fetching database:", error);
     }
     return null;
});

export async function generateMetadata({ params }) {
     const { slug } = await params;
     const data = await getBlogData(slug);
     if (!data) {
          return generatePageMetadata("not-found", "Page Not Found - Weekend UX", "The page you are looking for does not exist.", `/blog/${slug}`);
     }

     const title = data.seotitle || data.title || "Blog";
     const description = data.seodescription || data.title;
     const imageUrl = data.image || "";
     const baseUrl = getSiteUrl();
     const pageUrl = buildCanonicalUrl(`/blog/${slug}`);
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

export default async function BlogSlugPage({ params }) {
     const { slug } = await params;
     const data = await getBlogData(slug);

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
                    <a href="/" className="px-6 py-3 bg-official text-neutral rounded-lg font-bold hover:opacity-90 transition-all">
                         Go to Homepage
                    </a>
               </div>
          );
     }

     const heroTitle = data.title && data.title.trim()
          ? data.title.trim()
          : "Explore Our Blogs";

     return (
          <div className="min-h-screen bg-neutral text-white font-Barlow flex flex-col relative">
               <Breadcrumb />
               {/* Hero Header Section */}
               <BlogHero data={data} heroTitle={heroTitle} />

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
                                   "@type": "BlogPosting",
                                   "headline": heroTitle,
                                   "image": data?.image ? [data.image] : ["https://www.weekendux.in/images/weekend-ux-blogs-hero-bg.webp"],
                                   "datePublished": data?.date || "2026-01-01",
                                   "author": {
                                        "@type": "Person",
                                        "name": data?.author?.name || "Weekend UX Team"
                                   },
                                   "publisher": {
                                        "@type": "Organization",
                                        "name": "Weekend UX",
                                        "logo": {
                                             "@type": "ImageObject",
                                             "url": "https://www.weekendux.in/logo.png"
                                        }
                                   },
                                   "description": data?.seodescription || heroTitle
                              })
                         }}
                    />
               )}

               <BlogDetailsView data={data} />
               {/* <Testimonials /> */}
               <RelatedBlogs currentBlog={data} />
          </div>
     );
}
