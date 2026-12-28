import { Star, GraduationCap, Briefcase, Trophy } from "lucide-react";

const GENERAL_ICONS = [Star, GraduationCap, Briefcase, Trophy];

function getIconForItem(item, idx) {
  const name = (item?.name || "").toLowerCase();

  if (name.includes("rating") || name.includes("star") || name.includes("google"))
    return Star;

  if (
    name.includes("alumni") ||
    name.includes("student") ||
    name.includes("trained") ||
    name.includes("graduat")
  )
    return GraduationCap;

  if (
    name.includes("placement") ||
    name.includes("job") ||
    name.includes("career") ||
    name.includes("rate")
  )
    return Briefcase;

  if (
    name.includes("partner") ||
    name.includes("company") ||
    name.includes("trophy") ||
    name.includes("award")
  )
    return Trophy;

  return GENERAL_ICONS[idx % GENERAL_ICONS.length];
}

export default function SocialProofBar({ items }) {
  const defaultItems = [
    { value: "5 / 5", name: "Google Rating" },
    { value: "100+", name: "Alumni Trained" },
    { value: "99%", name: "Placement Rate" },
    { value: "50+", name: "Hiring Partners" },
  ];

  const displayItems =
    Array.isArray(items) && items.length > 0 ? items.slice(0, 4) : defaultItems;

  const gridColsClass =
    displayItems.length === 1
      ? "md:grid-cols-1"
      : displayItems.length === 2
        ? "md:grid-cols-2"
        : displayItems.length === 3
          ? "md:grid-cols-3"
        : "md:grid-cols-4";

  return (
    <section
      aria-label="Course highlights"
      className="relative z-20 w-full"
    >
      {/* Top half continues the dark Hero background; bottom half blends into the next section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-[#0B0B0D]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[#F8F6EE]"
      />

      <div className="relative custom-width mx-auto max-md:px-2.5">
        <div className="rounded-2xl bg-white/90 backdrop-blur-xl shadow-[0_18px_42px_rgba(11,11,13,0.18)] px-5 py-2 md:px-8 md:py-5">
          <div
            className={`grid grid-cols-1 ${gridColsClass} items-stretch divide-y md:divide-y-0 md:divide-x divide-[#1C1C1C]/15`}
          >
            {displayItems.map((item, idx) => {
              const IconComponent = getIconForItem(item, idx);

              return (
                <div
                  key={`${item.name || "metric"}-${idx}`}
                  className="flex items-center gap-4 py-3.5 md:py-1 md:px-4 lg:px-7 first:md:pl-0 last:md:pr-0"
                >
                  {/* Dark square icon badge with brand yellow icon */}
                  <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1C1C1C] text-[#F7D10A] shadow-xs">
                    <IconComponent size={20} strokeWidth={2} />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 text-left">
                    <span className="block font-Barlow text-[17px] md:text-[20px] font-extrabold leading-tight tracking-tight text-[#1C1C1C]">
                      {item.value || "100%"}
                    </span>
                    <span className="mt-0.5 block font-Barlow text-[12px] md:text-[13px] font-semibold uppercase tracking-[0.06em] text-[#1C1C1C]/65 leading-tight">
                      {item.name || "Metric"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}