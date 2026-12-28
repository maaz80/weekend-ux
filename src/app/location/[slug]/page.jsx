import { cache } from "react";
import Link from "next/link";
import LocationDetailsView from "@/components/Location/LocationDetailsView";
import Location from "@/models/Location";
import LocationTrainer from "@/models/LocationTrainer";
import LocationTrainerConfig from "@/models/LocationTrainerConfig";
import LocationKeyDetails from "@/models/LocationKeyDetails";
import LocationCurriculum from "@/models/LocationCurriculum";
import LocationEditorial from "@/models/LocationEditorial";
import { getCityFromLocation } from "@/utils/locations";
import connectDB from "@/config/db";
import { generatePageMetadata, getPageSEOData } from "@/utils/seo";
import { buildCanonicalUrl, getSiteUrl } from "@/utils/siteUrl";
import SchemaRenderer from "@/components/SchemaRenderer";

export const dynamicParams = true;

const staticLocationSlugs = [
     "ui-ux-design-course-in-bangalore",
     "ui-ux-design-course-in-mumbai",
     "ui-ux-design-course-in-delhi",
     "ui-ux-design-course-in-pune",
     "ui-ux-design-course-in-hyderabad",
     "ui-ux-design-course-in-ahmedabad",
     "ui-ux-design-course-in-agra",
     "ui-ux-design-course-in-noida",
     "ui-ux-design-course-in-gurgaon",
     "ui-ux-design-course-in-kolkata",
     "ui-ux-design-course-in-jaipur",
     "ui-ux-design-course-in-chandigarh",
     "ui-ux-design-course-in-chennai",
     "ui-ux-design-course-in-indore",
     "ui-ux-design-course-in-lucknow"
];

function getDefaultLocationData(slug) {
     const rawCity = (slug || "").replace("ui-ux-design-course-in-", "").replace(/-/g, " ");
     const city = rawCity ? rawCity.replace(/\b\w/g, c => c.toUpperCase()) : "India";

     return {
          slug,
          title: `UI UX Design Course in ${city}`,
          hero: [
               {
                    heading: `UI UX Design Course in ${city}`,
                    seotitle: `UI UX Design Course in ${city} | Weekend UX`,
                    seodescription: `Master UI UX design with hands-on projects, industry mentors, and portfolio guidance in ${city}.`,
                    buttonName: "Explore Programs",
                    slug,
                    cityname: city
               }
          ]
     };
}

export async function generateStaticParams() {
     const slugsSet = new Set(staticLocationSlugs);
     try {
          const dbPromise = (async () => {
               await connectDB();
               const locations = await Location.find().select("items.hero.slug items.slug").lean();
               if (Array.isArray(locations)) {
                    locations.forEach((group) => {
                         if (group.items && Array.isArray(group.items)) {
                              group.items.forEach((item) => {
                                   const s = item.hero?.[0]?.slug || item.slug;
                                   if (s) slugsSet.add(s);
                              });
                         }
                    });
               }
          })();

          const timeoutPromise = new Promise((resolve) => setTimeout(resolve, 10000));
          await Promise.race([dbPromise, timeoutPromise]);
     } catch (error) {
          console.error("Error generating location static params:", error);
     }
     return Array.from(slugsSet).map((slug) => ({ slug }));
}

// Fetch only location data
const getLocationData = cache(async (slug) => {
     try {
          const dbPromise = (async () => {
               await connectDB();

               // 1. Exact match by slug or valid ObjectId
               const isObjectId = /^[0-9a-fA-F]{24}$/.test(slug);
               const orQuery = [
                    { "items.hero.slug": slug },
                    { "items.slug": slug }
               ];
               if (isObjectId) {
                    orQuery.push({ "items._id": slug });
               }

               const locationDoc = await Location.findOne({
                    $or: orQuery
               }).select("items").lean();

               if (locationDoc && Array.isArray(locationDoc.items)) {
                    const item = locationDoc.items.find(it => (it.hero?.[0]?.slug === slug || it.slug === slug || (it._id && it._id.toString() === slug)));
                    if (item) return JSON.parse(JSON.stringify(item));
               }

               // 2. Loose match across all locations (handling variations like training-in, in-noida, etc.)
               const allDocs = await Location.find().select("items").lean();
               if (Array.isArray(allDocs)) {
                    const cleanSlug = (slug || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                    const targetCity = slug.includes("-in-")
                         ? slug.split("-in-").pop().replace(/[^a-z0-9]/g, "")
                         : cleanSlug.replace(/^(?:uiux)?(?:design)?(?:course)?(?:training)?(?:in)?/, "");

                    for (const group of allDocs) {
                         if (Array.isArray(group.items)) {
                              const match = group.items.find(it => {
                                   const itSlug = (it.hero?.[0]?.slug || it.slug || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                                   const itTitle = (it.hero?.[0]?.title || it.title || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                                   return (itSlug && (itSlug.includes(cleanSlug) || cleanSlug.includes(itSlug))) ||
                                          (targetCity && (itSlug.includes(targetCity) || itTitle.includes(targetCity)));
                              });
                              if (match) return JSON.parse(JSON.stringify(match));
                         }
                    }
               }

               return null;
          })();

          const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(null), 15000));
          const dbResult = await Promise.race([dbPromise, timeoutPromise]);
          if (dbResult) return dbResult;
     } catch (error) {
          console.error("Error in getLocationData fetching database:", error);
     }

     return getDefaultLocationData(slug);
});

export async function generateMetadata({ params }) {
     const { slug } = await params;
     const data = await getLocationData(slug);
     if (!data) {
          return generatePageMetadata("not-found", "Page Not Found - Weekend UX", "The page you are looking for does not exist.", `/location/${slug}`);
     }

     const hero0 = data.hero?.[0] || {};
     const title = hero0.seotitle || data.seotitle || hero0.title || data.title || "Location";
     const description = hero0.seodescription || data.seodescription || hero0.heading || data.title;
     const imageUrl = hero0.heroImage || hero0.image || data.heroImage || data.image?.imageurl || "";
     const baseUrl = getSiteUrl();
     const pageUrl = buildCanonicalUrl(`/location/${slug}`);
     const finalImageUrl = imageUrl || `${baseUrl}/images/location-details-hero-graphic.png`;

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

const getTrainerSection = cache(async (trainerTemplateId) => {
     if (!trainerTemplateId || !/^[0-9a-fA-F]{24}$/.test(String(trainerTemplateId))) {
          return null;
     }
     try {
          await connectDB();
          const [trainer, config] = await Promise.all([
               LocationTrainer.findById(trainerTemplateId).lean(),
               LocationTrainerConfig.findOne().lean(),
          ]);
          if (!trainer) return null;
          return JSON.parse(JSON.stringify({
               heading: config?.heading || "",
               subheading: config?.subheading || "",
               trainer,
          }));
     } catch (error) {
          console.error("Error fetching location trainer section:", error);
          return null;
     }
});

const getKeyDetailsSection = cache(async (keyDetailsTemplateId, locationItem) => {
     if (!keyDetailsTemplateId || !/^[0-9a-fA-F]{24}$/.test(String(keyDetailsTemplateId))) {
          return null;
     }
     try {
          await connectDB();
          const tpl = await LocationKeyDetails.findById(keyDetailsTemplateId).lean();
          if (!tpl) return null;
          const cityName = getCityFromLocation(locationItem) || "";
          const serialized = JSON.parse(JSON.stringify(tpl));
          if (cityName && typeof serialized.heading === "string") {
               serialized.heading = serialized.heading.replace(/\{city\}/gi, cityName);
          }
          if (cityName && typeof serialized.description === "string") {
               serialized.description = serialized.description.replace(/\{city\}/gi, cityName);
          }
          return serialized;
     } catch (error) {
          console.error("Error fetching location key details section:", error);
          return null;
     }
});

const getCurriculumSection = cache(async (curriculumTemplateId, locationItem) => {
     if (!curriculumTemplateId || !/^[0-9a-fA-F]{24}$/.test(String(curriculumTemplateId))) {
          return null;
     }
     try {
          await connectDB();
          const tpl = await LocationCurriculum.findById(curriculumTemplateId).lean();
          if (!tpl) return null;
          const cityName = getCityFromLocation(locationItem) || "";
          const serialized = JSON.parse(JSON.stringify(tpl));
          if (cityName && typeof serialized.heading === "string") {
               serialized.heading = serialized.heading.replace(/\{city\}/gi, cityName);
          }
          if (cityName && typeof serialized.description === "string") {
               serialized.description = serialized.description.replace(/\{city\}/gi, cityName);
          }
          return serialized;
     } catch (error) {
          console.error("Error fetching location curriculum section:", error);
          return null;
     }
});

const getEditorialSection = cache(async (editorialTemplateId) => {
     if (!editorialTemplateId || !/^[0-9a-fA-F]{24}$/.test(String(editorialTemplateId))) {
          return null;
     }
     try {
          await connectDB();
          const tpl = await LocationEditorial.findById(editorialTemplateId).lean();
          if (!tpl) return null;
          return JSON.parse(JSON.stringify(tpl));
     } catch (error) {
          console.error("Error fetching location editorial section:", error);
          return null;
     }
});

const EXPLICIT_NONE_TEMPLATE = "__none__";
const isValidTemplateObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(String(id || "").trim());

const getFallbackTemplateIds = cache(async () => {
     try {
          await connectDB();
          const [locations, trainers, curriculums, keyDetailsList, editorials] = await Promise.all([
               Location.find()
                    .select("items.trainerTemplateId items.curriculumTemplateId items.keyDetailsTemplateId items.editorialTemplateId")
                    .lean(),
               LocationTrainer.find().select("_id").lean(),
               LocationCurriculum.find().select("_id").lean(),
               LocationKeyDetails.find().select("_id").lean(),
               LocationEditorial.find().select("_id").lean(),
          ]);

          const validSets = {
               trainerTemplateId: new Set((trainers || []).map((doc) => String(doc._id))),
               curriculumTemplateId: new Set((curriculums || []).map((doc) => String(doc._id))),
               keyDetailsTemplateId: new Set((keyDetailsList || []).map((doc) => String(doc._id))),
               editorialTemplateId: new Set((editorials || []).map((doc) => String(doc._id))),
          };

          const usageCounts = {
               trainerTemplateId: new Map(),
               curriculumTemplateId: new Map(),
               keyDetailsTemplateId: new Map(),
               editorialTemplateId: new Map(),
          };

          for (const group of locations || []) {
               for (const item of group.items || []) {
                    for (const field of Object.keys(validSets)) {
                         const val = String(item?.[field] || "").trim();
                         if (val && val !== EXPLICIT_NONE_TEMPLATE && validSets[field].has(val)) {
                              usageCounts[field].set(val, (usageCounts[field].get(val) || 0) + 1);
                         }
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
          console.error("Error resolving fallback location templates:", error);
          return {};
     }
});

const resolveTemplateId = (rawValue, fallbackId) => {
     const trimmed = String(rawValue || "").trim();
     if (trimmed === EXPLICIT_NONE_TEMPLATE) return "";
     if (isValidTemplateObjectId(trimmed)) return trimmed;
     return fallbackId || "";
};

export default async function LocationSlugPage({ params }) {
     const { slug } = await params;
     const data = await getLocationData(slug);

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
          data?.curriculumTemplateId,
          data?.keyDetailsTemplateId,
          data?.editorialTemplateId,
     ].some((val) => {
          const trimmed = String(val || "").trim();
          return trimmed !== EXPLICIT_NONE_TEMPLATE && !isValidTemplateObjectId(trimmed);
     });

     const fallbackIds = needsTemplateFallback ? await getFallbackTemplateIds() : {};
     const effectiveTrainerId = resolveTemplateId(data?.trainerTemplateId, fallbackIds.trainerTemplateId);
     const effectiveCurriculumId = resolveTemplateId(data?.curriculumTemplateId, fallbackIds.curriculumTemplateId);
     const effectiveKeyDetailsId = resolveTemplateId(data?.keyDetailsTemplateId, fallbackIds.keyDetailsTemplateId);
     const effectiveEditorialId = resolveTemplateId(data?.editorialTemplateId, fallbackIds.editorialTemplateId);

     const [trainerSection, curriculum, keyDetails, editorial] = await Promise.all([
          effectiveTrainerId ? getTrainerSection(effectiveTrainerId) : Promise.resolve(null),
          effectiveCurriculumId ? getCurriculumSection(effectiveCurriculumId, data) : Promise.resolve(null),
          effectiveKeyDetailsId ? getKeyDetailsSection(effectiveKeyDetailsId, data) : Promise.resolve(null),
          effectiveEditorialId ? getEditorialSection(effectiveEditorialId) : Promise.resolve(null),
     ]);

     return (
          <>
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
                                   "@type": "EducationalOrganization",
                                   "name": `Weekend UX - ${data?.title || "Training Center"}`,
                                   "url": `https://www.weekendux.in/location/${data?.slug || ""}`,
                                   "description": data?.seodescription || `UI/UX Design Training Center in ${data?.title || "India"}`,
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

               <LocationDetailsView
                    data={data}
                    trainerSection={trainerSection}
                    curriculum={curriculum}
                    keyDetails={keyDetails}
                    editorial={editorial}
               />
          </>
     );
}
