import Link from "next/link";
import OptimizedImage from "@/components/ui/OptimizedImage";
import FAQ from "@/components/FAQ";
import connectDB from "@/config/db";
import DisclaimerModel from "@/models/Disclaimer";
import { normalizeLegalHtmlLinks } from "@/utils/legalHtml";

export const revalidate = 60; // Revalidate static cache every 60 seconds

async function getDisclaimerData() {
     try {
          await connectDB();
          let disclaimer = await DisclaimerModel.findOne().lean();
          if (!disclaimer) {
               // Return fallback if database document is not initialized yet
               return {
                    title: "Disclaimer",
                    content: "We value your privacy and are committed to protecting your personal information. We collect limited data—such as your name, contact details, and learning preferences—to provide personalized educational solutions and improve our services. Your data may be shared with trusted partners only for service-related purposes. We never sell or misuse your information. All data is stored securely and used in compliance with applicable privacy laws. By engaging with us, you consent to our data practices. For any queries or to manage your data, please contact us at info@weekendux.in",
                    relatedBlogs: {
                         title: "Related Blogs",
                         startheading: "Our",
                         midheading: "Latest",
                         endheading: "Articles",
                         description: "Stay updated with the latest trends and stories from our design blog."
                    }
               };
          }
          return JSON.parse(JSON.stringify(disclaimer));
     } catch (error) {
          console.error("Error fetching disclaimer in Server Component:", error);
          return null;
     }
}

export default async function Disclaimer() {
     const disclaimerData = await getDisclaimerData();

     const rawTitle = disclaimerData?.title?.trim() || "Disclaimer";
     const titleWords = rawTitle.split(" ");
     // If single word like "Disclaimer", it's entirely yellow matching the design screenshot
     const heroStart = titleWords.length > 1 ? titleWords.slice(0, -1).join(" ").toUpperCase() : "";
     const heroEnd = titleWords.length > 1 ? titleWords[titleWords.length - 1].toUpperCase() : rawTitle.toUpperCase();
     const heroGraphic = disclaimerData?.hero?.image || disclaimerData?.hero?.heroImage || "/images/disclaimer-hero-graphic.svg";
     const heroGraphicAlt = disclaimerData?.hero?.alt || `${heroStart} ${heroEnd}`.trim();

     const rawContent = disclaimerData?.content && disclaimerData.content.trim()
          ? disclaimerData.content.trim()
          : "We value your privacy and are committed to protecting your personal information...";
     const content = normalizeLegalHtmlLinks(rawContent);

     return (
          <div className="min-h-screen bg-white text-white font-Barlow flex flex-col relative">
               {/* Hero Header Section */}
               <section
                    id="disclaimer-hero"
                    data-navbar-light="true"
                    className="relative overflow-hidden text-white select-none bg-[#0B0B0D] pt-34 sm:pt-32 md:pt-36 lg:pt-40 pb-8 sm:pb-10 md:pb-14 lg:pb-16 flex items-center"
               >
                    <div className="relative w-full custom-width mx-auto px-4 sm:px-6 lg:px-16">
                         <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
                              {/* Left Column: Breadcrumb + Heading + Accent Bar */}
                              <div className="md:col-span-7 lg:col-span-6 xl:col-span-6 flex flex-col justify-center">
                                   {/* Breadcrumb: Home / Disclaimer */}
                                   <div className="flex items-center gap-2 text-xs sm:text-[13px] font-medium mb-3 sm:mb-4 select-none">
                                        <Link href="/" className="text-white/60 hover:text-white transition-colors">
                                             Home
                                        </Link>
                                        <span className="text-white/30">/</span>
                                        <span className="text-official font-semibold">
                                             Disclaimer
                                        </span>
                                   </div>

                                   {/* Heading: Oswald Bold */}
                                   <h1
                                        style={{ fontFamily: "'Oswald', serif" }}
                                        className="font-Oswald font-bold text-[34px] sm:text-[46px] lg:text-[54px] xl:text-[60px] leading-[1.05] tracking-tight uppercase"
                                   >
                                        {heroStart && <span className="text-white">{heroStart} </span>}
                                        <span className="text-official">{heroEnd}</span>
                                   </h1>

                                   {/* Yellow Accent Bar */}
                                   <div className="w-14 h-1 bg-official rounded-full mt-3.5" />
                              </div>

                              {/* Right Column: 3D Document Illustration */}
                              <div className="md:col-span-5 lg:col-span-6 xl:col-span-6 flex items-center justify-start md:justify-end">
                                   <div className="relative w-full max-w-[130px] sm:max-w-[160px] md:max-w-[180px] lg:max-w-[220px] xl:max-w-[240px] flex items-center justify-start md:justify-end">
                                        <OptimizedImage
                                             src={heroGraphic}
                                             alt={heroGraphicAlt}
                                             width={340}
                                             height={320}
                                             sizes="(max-width: 640px) 160px, (max-width: 1024px) 220px, 240px"
                                             objectFit="contain"
                                             crop="fit"
                                             className="w-full h-auto max-h-[140px] sm:max-h-[170px] md:max-h-[200px] lg:max-h-[240px] xl:max-h-[260px] object-contain object-left md:object-right drop-shadow-2xl transition-all duration-300"
                                             priority={true}
                                             fetchPriority="high"
                                             fallbackSrc="/images/disclaimer-hero-graphic.svg"
                                        />
                                   </div>
                              </div>
                         </div>
                    </div>
               </section>

               <div className="custom-width flex flex-col gap-4 items-start text-neutral px-4 button-neutral">
                    <div
                         className="w-full text-[14px] leading-6 my-8 blog-content"
                         dangerouslySetInnerHTML={{ __html: content || "" }}
                    />
               </div>
               <FAQ />
          </div>
     );
}
