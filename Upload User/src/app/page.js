import dynamic from "next/dynamic";
import Hero from "@/components/Home/Hero/Hero";
import OurPrograms from "@/components/Home/OurPrograms/OurPrograms";
import { generatePageMetadata } from "@/utils/seo";
import connectDB from "@/config/db";
import HomeModel from "@/models/Home";
import { getOptimizedCloudinaryUrl } from "@/utils/cloudinary";

// Below-the-fold components dynamically imported for automatic code-splitting & ultra-fast initial page load
const Details = dynamic(() => import("@/components/Home/Details/Details"));
// const Philosophy = dynamic(() => import("@/components/Home/Philosophy/Philosophy"));
const Testimonials = dynamic(() => import("@/components/Home/Testimonials/Testimonials"));
const RelatedBlogs = dynamic(() => import("@/components/RelatedBlogs"));
const FAQ = dynamic(() => import("@/components/FAQ"));

export async function generateMetadata() {
     return generatePageMetadata("home", "Weekend UX - Learn UI/UX Design & Development", "Join Weekend UX to kickstart your career in UI/UX design, AI design tools, video editing, and product design with expert-led courses.");
}

async function getHomeHeroImage() {
  try {
    await connectDB();
    const doc = await HomeModel.findOne({}, { hero: { $slice: 1 } }).lean();
    return doc?.hero?.[0]?.image || doc?.hero?.[0]?.bgImage || "/images/home-hero-slide-1.png";
  } catch {
    return "/images/home-hero-slide-1.png";
  }
}

export default async function Home() {
  const rawHeroImg = await getHomeHeroImage();
  const isCloudinary = rawHeroImg.includes("cloudinary.com");
  const heroPreloadUrl = isCloudinary
    ? getOptimizedCloudinaryUrl(rawHeroImg, { width: 560, quality: "50", format: "auto", crop: "fit" })
    : rawHeroImg;
  const heroSrcSet = isCloudinary
    ? [160, 240, 320, 380, 420, 480, 540, 600, 680, 768, 900, 1080]
        .map((w) => `${getOptimizedCloudinaryUrl(rawHeroImg, { width: w, quality: "50", format: "auto", crop: "fit" })} ${w}w`)
        .join(", ")
    : null;

  return (
    <main className="min-h-screen bg-neutral text-white">
      {heroSrcSet ? (
        <link
          rel="preload"
          as="image"
          imageSrcSet={heroSrcSet}
          imageSizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 560px"
          fetchPriority="high"
        />
      ) : (
        <link rel="preload" as="image" href={heroPreloadUrl} fetchPriority="high" />
      )}
      <Hero />
      <OurPrograms />
      <Details />
      {/* <Philosophy /> */}
      <Testimonials />
      <RelatedBlogs />
      <FAQ />
    </main>
  );
}