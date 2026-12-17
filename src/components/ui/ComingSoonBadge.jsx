export function isComingSoonPath(rawLink) {
     const normalized = typeof rawLink === "string" ? rawLink.trim().toLowerCase() : "";
     return (
          normalized === "/coming-soon" ||
          normalized === "coming-soon" ||
          normalized.startsWith("/coming-soon/") ||
          normalized.startsWith("/coming-soon?")
     );
}

export default function ComingSoonBadge({ dark = false, className = "" }) {
     return (
          <span
               className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9.5px] font-bold uppercase tracking-wider leading-none shrink-0 ${
                    dark
                         ? "bg-official/15 text-official border border-official/35"
                         : "bg-[#FFF6CC] text-[#7A5900] border border-official/50"
               } ${className}`}
          >
               Soon
          </span>
     );
}
