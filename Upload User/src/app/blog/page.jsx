import Link from "next/link";
import OptimizedImage from "@/components/ui/OptimizedImage";
import RelatedBlogs from "@/components/RelatedBlogs";
import FAQ from "@/components/FAQ";
import BlogListingClient from "@/components/Blogs/BlogListingClient";
import connectDB from "@/config/db";
import BlogModel from "@/models/Blog";

// Fetch blog data at build time — no client-side fetching
async function getBlogsData() {
     try {
          await connectDB();
          const blogDoc = await BlogModel.findOne().lean();
          return blogDoc ? JSON.parse(JSON.stringify(blogDoc)) : null;
     } catch (e) {
          console.error("Failed to fetch blogs data at build time:", e);
          return null;
     }
}

export default async function Blogs() {
     const blogsData = await getBlogsData();

     const hero = blogsData?.hero || {};
     const heroStart = (hero.starttitle?.trim() || "OUR LATEST").toUpperCase();
     const heroEnd = (hero.endtitle?.trim() || "BLOGS").toUpperCase();
     const heroGraphic = hero.image || hero.heroImage || "/images/blogs-hero-graphic.png";
     const heroGraphicAlt = hero.alt || `${heroStart} ${heroEnd}`;

     const featuredStart = blogsData?.featuredblogs?.starttitle?.trim() || "Featured";
     const featuredEnd = blogsData?.featuredblogs?.endtitle?.trim() || "Blogs";
     const blogsList = blogsData?.blogs || [];

     return (
          <div className="min-h-screen  text-white font-Barlow flex flex-col relative">
               {/* Hero Header Section */}
               <section
                    id="blogs-hero"
                    data-navbar-light="true"
                    className="relative overflow-hidden text-white select-none bg-[#0B0B0D] pt-34 sm:pt-32 md:pt-36 lg:pt-40 pb-8 sm:pb-10 md:pb-14 lg:pb-16 flex items-center"
               >
                    <div className="relative w-full custom-width mx-auto px-4 sm:px-6 lg:px-16">
                         <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
                              {/* Left Column: Breadcrumb + Heading + Accent Bar */}
                              <div className="md:col-span-7 lg:col-span-6 xl:col-span-6 flex flex-col justify-center">
                                   {/* Breadcrumb: Home / Blogs */}
                                   <div className="flex items-center gap-2 text-xs sm:text-[13px] font-medium mb-3 sm:mb-4 select-none">
                                        <Link href="/" className="text-white/60 hover:text-white transition-colors">
                                             Home
                                        </Link>
                                        <span className="text-white/30">/</span>
                                        <span className="text-official font-semibold">
                                             Blogs
                                        </span>
                                   </div>

                                   {/* Heading: Oswald Bold */}
                                   <h1
                                        style={{ fontFamily: "'Oswald', serif" }}
                                        className="font-Oswald font-bold text-[34px] sm:text-[46px] lg:text-[54px] xl:text-[60px] leading-[1.05] tracking-tight uppercase"
                                   >
                                        <span className="text-white">{heroStart} </span>
                                        <span className="text-official">{heroEnd}</span>
                                   </h1>

                                   {/* Yellow Accent Bar */}
                                   <div className="w-14 h-1 bg-official rounded-full mt-3.5" />
                              </div>

                              {/* Right Column: Cards Illustration / Dynamic Graphic (Prominent & large in PC view) */}
                              <div className="md:col-span-5 lg:col-span-6 xl:col-span-6 flex items-center justify-start md:justify-end">
                                   <div className="relative w-full max-w-35 sm:max-w-50 md:max-w-50 lg:max-w-90 xl:max-w-90 flex items-center justify-start md:justify-end">
                                        <OptimizedImage
                                             src={heroGraphic}
                                             alt={heroGraphicAlt}
                                             width={800}
                                             height={734}
                                             sizes="(max-width: 640px) 245px, (max-width: 1024px) 245px, 360px"
                                             objectFit="contain"
                                             crop="fit"
                                             className="w-full h-auto max-h-35 sm:max-h-45 md:max-h-65 lg:max-h-90 xl:max-h-90 object-contain object-left md:object-right drop-shadow-2xl transition-all duration-300"
                                             priority={true}
                                             fetchPriority="high"
                                             fallbackSrc="/images/blogs-hero-graphic.png"
                                        />
                                   </div>
                              </div>
                         </div>
                    </div>
               </section>

               {/* Blog listing — client component handles pagination state only */}
               <BlogListingClient
                    blogsList={blogsList}
                    featuredStart={featuredStart}
                    featuredEnd={featuredEnd}
               />

               {/* <Testimonials /> */}
               <RelatedBlogs />
               <FAQ />
          </div>
     );
}
