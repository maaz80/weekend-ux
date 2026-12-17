import Link from "next/link";
import OptimizedImage from "@/components/ui/OptimizedImage";
import FAQ from "@/components/FAQ";
import Content from "@/components/Contact/Content";

// Database imports for server-side pre-rendering
import connectDB from "@/config/db";
import ContactModel from "@/models/Contact";

export default async function ContactUs() {
     let contactData = null;
     try {
          await connectDB();
          const doc = await ContactModel.findOne().lean();
          if (doc) {
               contactData = JSON.parse(JSON.stringify(doc));
          }
     } catch (error) {
          console.error("Failed to fetch contact page configuration on server:", error);
     }

     const rawTitle = contactData?.title?.trim() || "Contact Us";
     const titleWords = rawTitle.split(" ");
     const heroStart = titleWords.length > 1 ? titleWords.slice(0, -1).join(" ").toUpperCase() : "";
     const heroEnd = titleWords.length > 1 ? titleWords[titleWords.length - 1].toUpperCase() : rawTitle.toUpperCase();
     const heroGraphic = contactData?.hero?.image || contactData?.hero?.heroImage || "/images/contact-hero-graphic.svg";
     const heroGraphicAlt = contactData?.hero?.alt || `${heroStart} ${heroEnd}`.trim();

     return (
          <div className="min-h-screen text-white font-Barlow flex flex-col relative">
               {/* Hero Header Section */}
               <section
                    id="contact-hero"
                    data-navbar-light="true"
                    className="relative overflow-hidden text-white select-none bg-[#0B0B0D] pt-34 sm:pt-32 md:pt-36 lg:pt-40 pb-8 sm:pb-10 md:pb-14 lg:pb-16 flex items-center"
               >
                    <div className="relative w-full custom-width mx-auto px-4 sm:px-6 lg:px-16">
                         <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
                              {/* Left Column: Breadcrumb + Heading + Accent Bar */}
                              <div className="md:col-span-7 lg:col-span-6 xl:col-span-6 flex flex-col justify-center">
                                   {/* Breadcrumb: Home / Contact Us */}
                                   <div className="flex items-center gap-2 text-xs sm:text-[13px] font-medium mb-3 sm:mb-4 select-none">
                                        <Link href="/" className="text-white/60 hover:text-white transition-colors">
                                             Home
                                        </Link>
                                        <span className="text-white/30">/</span>
                                        <span className="text-official font-semibold">
                                             Contact Us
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

                              {/* Right Column: Origami Paper Airplane Graphic */}
                              <div className="md:col-span-5 lg:col-span-6 xl:col-span-6 flex items-center justify-start md:justify-end">
                                   <div className="relative w-full max-w-[180px] sm:max-w-[240px] md:max-w-[280px] lg:max-w-[340px] xl:max-w-[380px] flex items-center justify-start md:justify-end">
                                        <OptimizedImage
                                             src={heroGraphic}
                                             alt={heroGraphicAlt}
                                             width={540}
                                             height={240}
                                             objectFit="contain"
                                             crop="fit"
                                             className="w-full h-auto max-h-[140px] sm:max-h-[170px] md:max-h-[220px] lg:max-h-[260px] xl:max-h-[280px] object-contain object-left md:object-right drop-shadow-2xl transition-all duration-300"
                                             priority={true}
                                             fetchPriority="high"
                                             fallbackSrc="/images/contact-hero-graphic.svg"
                                        />
                                   </div>
                              </div>
                         </div>
                    </div>
               </section>

               <Content data={contactData} />
               <FAQ />
          </div>
     );
}
