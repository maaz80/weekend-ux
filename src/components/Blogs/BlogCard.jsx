import React from 'react'
import { IoIosArrowForward } from 'react-icons/io'
import Link from 'next/link'
import OptimizedImage from '@/components/ui/OptimizedImage'

const BlogCard = ({
     blog,
     height = 'h-55.5 md:h-90',
     priority = false,
     fetchPriority = undefined,
     titleColor = "text-neutral",
     arrowColor = "text-neutral",
     imgBgColor = "bg-zinc-100"
}) => {
     const slugOrId = blog?.slug || blog?._id || blog?.id || "";
     const imageSrc = blog?.image && blog.image.trim() ? blog.image.trim() : "/images/hero-bg.webp";
     const rawAlt = blog?.alt?.trim();
     const titleText = blog?.title?.trim();
     const imageAlt = rawAlt
          ? (titleText && rawAlt.toLowerCase() === titleText.toLowerCase() ? `${rawAlt} blog cover` : rawAlt)
          : (titleText ? `${titleText} blog cover` : "Weekend UX blog");

     return (
          <div>
               <Link href={`/blog/${slugOrId}`} className="block">
                    <article
                         className="group cursor-pointer"
                    >
                         {/* Image */}
                         <div className={`overflow-hidden rounded-2xl ${imgBgColor}`}>
                              <OptimizedImage
                                   src={imageSrc}
                                   alt={imageAlt}
                                   width={380}
                                   height={222}
                                   className={`w-full object-cover transition duration-700 group-hover:scale-105 ${height}`}
                                   sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                                   priority={priority}
                                   fetchPriority={fetchPriority}
                              />
                         </div>

                         {/* Title */}
                         <div className="mt-2 md:mt-1 flex items-start justify-between gap-4">
                              <h2 className={`font-Barlow text-[22px] md:text-[26px] lg:text-[30px] leading-[1.35] line-clamp-2 font-semibold ${titleColor}`}>
                                   {blog?.title || "Untitled Post"}
                              </h2>

                              <IoIosArrowForward
                                   size={22}
                                   className={`mt-1 md:mt-2 shrink-0 opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100 ${arrowColor}`}
                              />
                         </div>
                    </article>
               </Link>
          </div>
     )
}

export default BlogCard;