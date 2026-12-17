import Image from "next/image";

const Content = ({
     data,
     textColor = "text-neutral",
     fontSize = "text-[22px] leading-[1.55] lg:text-[32px] font-medium",
     showDiamond = true,
     diamondOpacity = "opacity-50"
}) => {
     const quote = data && typeof data === "string" && data.trim()
          ? data.trim()
          : "“Design can't be learned by watching someone else design. Weekend UX exists because the only way to get better is to sit down, make something, and get honest feedback on it.”";



     return (
          <div className="relative py-9 md:py-15 custom-width px-5 md:px-5 button-neutral">
               <div className={`text-left font-Barlow pt-5 z-40 relative md:pt-0 max-w-315 mx-auto ${fontSize} ${textColor}`}>{quote}</div>
               {showDiamond && (
                    <Image
                         src='/images/weekend-ux-decorative-diamond.webp'
                         alt="weekend-ux-decorative-diamond"
                         className={`w-24 md:w-50 h-auto absolute right-1 md:-right-13 -top-13 md:top-0 z-30 ${diamondOpacity}`}
                         width={200}
                         height={200}
                         style={{ height: 'auto' }}
                    />
               )}
          </div>
     )
}

export default Content;