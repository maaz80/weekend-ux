import DecorativeImage from "@/app/assets/weekend-ux-contact-decorative-image.webp";
import OptimizedImage from "@/components/ui/OptimizedImage";
import Form from "./Form";
import InteractiveMap from "./InteractiveMap";
import ObfuscatedEmail from "@/components/ui/ObfuscatedEmail";
import { MapPin, Phone, TrainFront, Send } from "lucide-react";

function extractCoordsFromGoogleMapsUrl(url) {
     if (typeof url !== "string" || !url.trim()) return null;
     const atMatch = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(url);
     if (atMatch) return { lat: Number(atMatch[1]), lng: Number(atMatch[2]) };
     const dMatch = /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/.exec(url);
     if (dMatch) return { lat: Number(dMatch[1]), lng: Number(dMatch[2]) };
     const qMatch = /[?&](?:q|query|ll)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(url);
     if (qMatch) return { lat: Number(qMatch[1]), lng: Number(qMatch[2]) };
     return null;
}

const Content = ({
     data,
     bgColor = "bg-[#FFFCEE]",
     infoTextColor = "text-neutral-600",
     inquiriesTitleColor = "text-neutral",
     locationTitleColor = "text-neutral",
     socialTitleColor = "text-neutral",
     mapRounded = "rounded-2xl",
     formBgColor = "bg-white",
     formHeadingColor = "text-neutral",
     formShadow = "shadow-[0_8px_24px_rgba(156,163,175,0.15)]"
}) => {
     const leftSection = data?.leftsection;

     const imageSrc = leftSection?.image && leftSection.image.trim()
          ? leftSection.image.trim()
          : DecorativeImage.src || DecorativeImage;

     const inquiriesTitle = leftSection?.inquiries?.title && leftSection.inquiries.title.trim()
          ? leftSection.inquiries.title.trim()
          : "Inquiries";

     const inquiriesEmail = leftSection?.inquiries?.email && leftSection.inquiries.email.trim()
          ? leftSection.inquiries.email.trim()
          : "info@weekendux.in";

     const inquiriesPhone = leftSection?.inquiries?.phone && leftSection.inquiries.phone.trim()
          ? leftSection.inquiries.phone.trim()
          : "+91 888 888 8888";

     const locationTitle = leftSection?.location?.title && leftSection.location.title.trim()
          ? leftSection.location.title.trim()
          : "Location";

     const locationAddress = leftSection?.location?.address && leftSection.location.address.trim()
          ? leftSection.location.address.trim()
          : "424 Madison Avenue\nNew Delhi, DL 10017";

     const socialTitle = leftSection?.social?.title && leftSection.social.title.trim()
          ? leftSection.social.title.trim()
          : "Socials";

     const rawPlatforms = leftSection?.social?.platform;
     const hasValidPlatforms = Array.isArray(rawPlatforms) && rawPlatforms.length > 0 && rawPlatforms.some(p => p.label && p.label.trim());

     const socialPlatforms = hasValidPlatforms
          ? rawPlatforms.filter(p => p.label && p.label.trim()).map(p => ({
               label: p.label.trim(),
               url: p.url && p.url.trim() ? p.url.trim() : "#"
          }))
          : [
               { label: "Instagram", url: "#" },
               { label: "LinkedIn", url: "#" },
               { label: "Dribbble", url: "#" }
          ];

     const rawMapCard = data?.mapCard;
     const hasCustomMapCard = Boolean(
          rawMapCard && (
               rawMapCard.title?.trim() ||
               rawMapCard.address?.trim() ||
               rawMapCard.mobile?.trim() ||
               rawMapCard.nearestMetro?.trim()
          )
     );
     const showMapCard = rawMapCard?.enabled !== false;
     const mapCardTitle = hasCustomMapCard
          ? (rawMapCard.title?.trim() || "Our Classroom")
          : "Our Classroom";
     const mapCardAddress = hasCustomMapCard
          ? (rawMapCard.address?.trim() || "")
          : (leftSection?.location?.address?.trim() || "C-117, Phase I, Block I, Naraina Industrial Area, Naraina Vihar, New Delhi, Delhi 110028");
     const mapCardMobile = hasCustomMapCard
          ? (rawMapCard.mobile?.trim() || "")
          : (leftSection?.inquiries?.phone?.trim() || "+91 95992 72764");
     const mapCardMetro = hasCustomMapCard
          ? (rawMapCard.nearestMetro?.trim() || "")
          : "Naraina Vihar Metro Station - Pink Line";
     const mapCardLink = rawMapCard?.mapLink?.trim() || "";
     const parsedLinkCoords = extractCoordsFromGoogleMapsUrl(mapCardLink);
     const hasSavedCoords =
          rawMapCard?.latitude !== undefined &&
          rawMapCard?.latitude !== null &&
          rawMapCard?.latitude !== "" &&
          rawMapCard?.longitude !== undefined &&
          rawMapCard?.longitude !== null &&
          rawMapCard?.longitude !== "" &&
          Number.isFinite(Number(rawMapCard.latitude)) &&
          Number.isFinite(Number(rawMapCard.longitude));
     const mapLat = hasSavedCoords ? Number(rawMapCard.latitude) : parsedLinkCoords?.lat;
     const mapLng = hasSavedCoords ? Number(rawMapCard.longitude) : parsedLinkCoords?.lng;
     const hasCoords = Number.isFinite(mapLat) && Number.isFinite(mapLng);
     const directionsHref = mapCardLink || (hasCoords
          ? `https://www.google.com/maps/search/?api=1&query=${mapLat},${mapLng}`
          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapCardAddress || mapCardTitle)}`);

     return (
          <section className={`pt-10 pb-0 md:py-16 font-Barlow ${bgColor} px-2 button-neutral`}>
               <div className="custom-width px-4 md:px-6 lg:px-8">

                    {/* ================= TOP SECTION ================= */}

                    <div className="grid grid-cols-1 lg:grid-cols-2 overflow-hidden">

                         {/* LEFT SIDE */}

                         <div className="mr-0 md:mr-5">

                              {/* Image */}

                              <div className="overflow-hidden rounded-2xl">
                                   <OptimizedImage
                                        src={imageSrc}
                                        alt="weekend-ux-contact-decorative-image"
                                        className="w-full h-60 md:h-80 object-cover"
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                        priority={true}
                                        fetchPriority="high"
                                   />
                              </div>

                              {/* Info Grid */}

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-8 mt-4 md:mt-8">

                                   {/* Enquiries */}

                                   <div>
                                        <h2 className={`text-[24px] font-bold mb-3 ${inquiriesTitleColor}`}>
                                             {inquiriesTitle}
                                        </h2>

                                        <div className={`text-sm md:text-[16px] ${infoTextColor}`}>
                                             <p><ObfuscatedEmail email={inquiriesEmail} /></p>
                                             <p>{inquiriesPhone}</p>
                                        </div>
                                   </div>

                                   {/* Location */}

                                   <div>
                                        <h2 className={`text-[24px] font-bold mb-3 ${locationTitleColor}`}>
                                             {locationTitle}
                                        </h2>

                                        <div className={`text-sm md:text-[16px] leading-6 ${infoTextColor}`}>
                                             {locationAddress.split('\n').map((line, idx) => (
                                                  <p key={idx}>{line}</p>
                                             ))}
                                        </div>
                                   </div>

                                   {/* Social */}

                                   <div>
                                        <h2 className={`text-[24px] font-bold mb-3 ${socialTitleColor}`}>
                                             {socialTitle}
                                        </h2>

                                        <div className={`flex flex-wrap gap-4 text-sm italic ${infoTextColor}`}>
                                             {socialPlatforms.map((social, idx) => (
                                                  <a key={idx} href={social.url}>{social.label}</a>
                                             ))}
                                        </div>
                                   </div>

                              </div>
                         </div>


                         {/* RIGHT SIDE */}

                         <div className={`mt-5 mb-5 md:mt-0 p-5 md:p-10 rounded-2xl ${formBgColor} ${formShadow}`}>

                              <h2 className={`font-Oswald text-[26px] font-semibold text-neutral leading-[1.2] md:leading-9 text-start md:text-center mb-8 ${formHeadingColor}`}>
                                   Enquire Here!
                              </h2>

                              <Form />
                         </div>
                    </div>

                    {/* ================= MAP SECTION ================= */}

                    <div className="pt-3 md:pt-10">

                         <div className="relative">

                              {/* Interactive Real Map Box (Full-bleed responsive across Mobile & Desktop) */}
                              <div className={`relative w-full h-80 sm:h-90 md:h-120 lg:h-138 overflow-hidden ${mapRounded} border border-neutral-200/80 bg-neutral-100`}>
                                   <InteractiveMap
                                        latitude={mapLat}
                                        longitude={mapLng}
                                        address={mapCardAddress}
                                        markerTitle={mapCardTitle || "Our Classroom"}
                                        directionsHref={directionsHref}
                                   />
                              </div>

                              {/* Dynamic Floating Card */}
                              {showMapCard && (mapCardTitle || mapCardAddress || mapCardMobile || mapCardMetro) && (
                                   <div className="mt-5 md:mt-0 md:absolute md:top-6 md:left-6 lg:top-8 lg:left-8 md:w-82 lg:w-96 z-10">
                                        <div className="bg-white text-[#141414] rounded-2xl p-5 sm:p-6 shadow-[0_16px_40px_rgba(0,0,0,0.14)] border border-neutral-200/80">
                                             <div className="flex items-center gap-3.5 pb-4 border-b border-neutral-200">
                                                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-[10px] bg-[#111111] flex items-center justify-center shrink-0">
                                                       <svg
                                                            viewBox="0 0 36 36"
                                                            className="w-6 h-6"
                                                            fill="none"
                                                            aria-hidden="true"
                                                       >
                                                            <defs>
                                                                 <linearGradient id="classroomLogoGrad" x1="6" y1="6" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                                                                      <stop offset="0%" stopColor="#F7D10A" />
                                                                      <stop offset="100%" stopColor="#E5A224" />
                                                                 </linearGradient>
                                                            </defs>
                                                            <path
                                                                 d="M7.5 6.5H13.5V13.5C13.5 16.2 15.5 17 18 17C15.5 17 13.5 17.8 13.5 20.5V29.5C9.5 27.5 7.5 23.8 7.5 19V6.5Z"
                                                                 stroke="url(#classroomLogoGrad)"
                                                                 strokeWidth="2.4"
                                                                 strokeLinecap="round"
                                                                 strokeLinejoin="round"
                                                            />
                                                            <path
                                                                 d="M28.5 6.5H22.5V13.5C22.5 16.2 20.5 17 18 17C20.5 17 22.5 17.8 22.5 20.5V29.5C26.5 27.5 28.5 23.8 28.5 19V6.5Z"
                                                                 stroke="url(#classroomLogoGrad)"
                                                                 strokeWidth="2.4"
                                                                 strokeLinecap="round"
                                                                 strokeLinejoin="round"
                                                            />
                                                       </svg>
                                                  </div>
                                                  <h3 className="font-Oswald font-bold uppercase tracking-wide text-[21px] sm:text-[23px] text-[#141414] leading-none">
                                                       {mapCardTitle}
                                                  </h3>
                                             </div>

                                             <div className="divide-y divide-neutral-200">
                                                  {mapCardAddress && (
                                                       <div className="flex items-start gap-3.5 py-4">
                                                            <div className="w-9 h-9 rounded-full bg-[#111111] text-[#F7D10A] flex items-center justify-center shrink-0 mt-0.5">
                                                                 <MapPin size={16} />
                                                            </div>
                                                            <div className="min-w-0">
                                                                 <span className="block text-[11px] font-bold uppercase tracking-[0.08em] text-neutral-400 mb-0.5">
                                                                      Address
                                                                 </span>
                                                                 <p className="whitespace-pre-line text-[13.5px] sm:text-[14px] font-semibold text-[#1C1C1C] leading-snug">
                                                                      {mapCardAddress}
                                                                 </p>
                                                            </div>
                                                       </div>
                                                  )}

                                                  {mapCardMobile && (
                                                       <div className="flex items-center gap-3.5 py-4">
                                                            <div className="w-9 h-9 rounded-full bg-[#111111] text-[#F7D10A] flex items-center justify-center shrink-0">
                                                                 <Phone size={15} />
                                                            </div>
                                                            <div className="min-w-0">
                                                                 <span className="block text-[11px] font-bold uppercase tracking-[0.08em] text-neutral-400 mb-0.5">
                                                                      Mobile
                                                                 </span>
                                                                 <a
                                                                      href={`tel:${mapCardMobile.replace(/\s+/g, "")}`}
                                                                      className="text-[14px] font-semibold text-[#1C1C1C] hover:underline"
                                                                 >
                                                                      {mapCardMobile}
                                                                 </a>
                                                            </div>
                                                       </div>
                                                  )}

                                                  {mapCardMetro && (
                                                       <div className="flex items-start gap-3.5 py-4">
                                                            <div className="w-9 h-9 rounded-full bg-[#111111] text-[#F7D10A] flex items-center justify-center shrink-0 mt-0.5">
                                                                 <TrainFront size={16} />
                                                            </div>
                                                            <div className="min-w-0">
                                                                 <span className="block text-[11px] font-bold uppercase tracking-[0.08em] text-neutral-400 mb-0.5">
                                                                      Nearest Metro
                                                                 </span>
                                                                 <p className="whitespace-pre-line text-[13.5px] sm:text-[14px] font-semibold text-[#1C1C1C] leading-snug">
                                                                      {mapCardMetro}
                                                                 </p>
                                                            </div>
                                                       </div>
                                                  )}
                                             </div>

                                             <div className="pt-4 border-t border-neutral-200 flex items-center gap-3">
                                                  <a
                                                       href={directionsHref}
                                                       target="_blank"
                                                       rel="noopener noreferrer"
                                                       className="flex-1 bg-official border border-official text-[#111111] font-Barlow font-bold uppercase text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
                                                  >
                                                       {/* <Send size={15} /> */}
                                                       <span>Get Directions</span>
                                                  </a>

                                                  {mapCardMobile && (
                                                       <a
                                                            href={`tel:${mapCardMobile.replace(/\s+/g, "")}`}
                                                            className="bg-white hover:bg-neutral-50 text-[#111111] border-[1.5px] border-[#1C1C1C] font-Barlow font-bold uppercase text-sm py-3 px-5 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                                                       >
                                                            Call Now
                                                       </a>
                                                  )}
                                             </div>
                                        </div>
                                   </div>
                              )}

                              {/* <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">

                                   <div className="bg-official rounded-xl px-8 py-6 text-center shadow-xl">

                                        <h3 className="font-Barlow font-bold text-[24px] text-neutral">
                                             Our Classroom
                                        </h3>

                                        <p className="mt-2 text-sm text-neutral-700 leading-6">
                                             Address line one maximum
                                             <br />
                                             2 lines
                                        </p>

                                        <div className="flex justify-center mt-4">
                                             <div className="w-3 h-3 rounded-full bg-neutral"></div>
                                        </div>

                                   </div>

                              </div> */}

                         </div>

                    </div>

               </div>
          </section>
     );
};

export default Content;