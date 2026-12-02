"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { HiChevronDown, HiChevronUp } from "react-icons/hi2";
import { useHomeData } from "@/context/HomeDataContext";

const DEFAULT_LOCATIONS = [
  {
    _id: "loc-1",
    title: "UI UX Design Course Locations",
    slug: "ui-ux-design-course-locations",
    items: [
      { _id: "l-1", title: "UI UX Design Course in Bangalore", slug: "ui-ux-design-course-in-bangalore", hero: [{ title: "UI UX Design Course in Bangalore" }] },
      { _id: "l-2", title: "UI UX Design Course in Mumbai", slug: "ui-ux-design-course-in-mumbai", hero: [{ title: "UI UX Design Course in Mumbai" }] },
      { _id: "l-3", title: "UI UX Design Course in Delhi", slug: "ui-ux-design-course-in-delhi", hero: [{ title: "UI UX Design Course in Delhi" }] },
      { _id: "l-4", title: "UI UX Design Course in Pune", slug: "ui-ux-design-course-in-pune", hero: [{ title: "UI UX Design Course in Pune" }] },
      { _id: "l-5", title: "UI UX Design Course in Hyderabad", slug: "ui-ux-design-course-in-hyderabad", hero: [{ title: "UI UX Design Course in Hyderabad" }] },
    ],
  },
];

function getCityFromLocation(item) {
  const hero0 = Array.isArray(item?.hero) ? item.hero[0] : (item?.hero || {});
  const directCity = item?.city || item?.cityname || hero0?.city || hero0?.cityname;
  if (directCity && typeof directCity === "string" && directCity.trim() && !directCity.toLowerCase().includes("course")) {
    return directCity.trim();
  }
  const title = hero0?.title || hero0?.heading || item?.title || "";
  const fromTitle = title
    .replace(/^(?:best\s+)?(?:ui\s*\/?\s*ux)\s*(?:design)?\s*(?:course)?\s*(?:training)?\s*(?:institute\s+)?(?:in\s+)?/i, "")
    .replace(/^in\s+/i, "")
    .trim();
  if (fromTitle && fromTitle.length < 30 && !fromTitle.toLowerCase().includes("course") && !fromTitle.toLowerCase().includes("training")) {
    return fromTitle;
  }
  const slug = hero0?.slug || item?.slug || "";
  const rawCity = slug.includes("-in-")
    ? slug.split("-in-").pop()
    : slug.replace(/^(?:ui-ux)?(?:-design)?(?:-course)?(?:-training)?(?:-in)?-?/, "");
  return rawCity
    .split("-")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
}

export default function MoreLocationLinks({ currentSlug = "" }) {
  const { locationsData } = useHomeData() || {};
  const [showAll, setShowAll] = useState(false);

  // Extract cities exclusively from location pages configured for the site / footer
  const cityLinks = useMemo(() => {
    const locations = (Array.isArray(locationsData) && locationsData.length > 0)
      ? locationsData
      : DEFAULT_LOCATIONS;

    const allItems = locations.flatMap((group) => (Array.isArray(group?.items) ? group.items : []));
    const mergedMap = new Map();

    allItems.forEach((item) => {
      const slug = item?.hero?.[0]?.slug || item?.slug;
      if (!slug) return;
      const cleanSlug = slug.replace(/^\/location\//, "").replace(/^\/|\/$/g, "");
      if (!mergedMap.has(cleanSlug)) {
        mergedMap.set(cleanSlug, {
          name: getCityFromLocation(item),
          url: `/location/${cleanSlug}`,
          slug: cleanSlug,
        });
      }
    });

    const cleanCurrent = (currentSlug || "").replace(/^\/location\//, "").replace(/^\/|\/$/g, "");

    return Array.from(mergedMap.values()).filter((c) => c.slug !== cleanCurrent);
  }, [locationsData, currentSlug]);

  const initialVisibleCount = 8;
  const visibleItems = showAll ? cityLinks : cityLinks.slice(0, initialVisibleCount);
  const remainingCount = cityLinks.length - initialVisibleCount;

  if (!cityLinks || cityLinks.length === 0) {
    return null;
  }

  return (
    <section className="bg-[#FAF8F2]/60 px-4 pt-10 pb-35 sm:px-6 md:px-3 md:pt-14 md:pb-70 font-urbanist border-t border-[#EDE9DC]/80">
      <div className="max-w-310 mx-auto">
        {/* Main Heading */}
        <h2 className="text-xl sm:text-2xl md:text-[26px] font-bold text-[#1C1C1C] mb-5 tracking-tight font-urbanist">
          More UI UX courses by Locations
        </h2>

        {/* Clean Rounded Card matching screenshot */}
        <div className="bg-white rounded-xl border border-gray-200/90 shadow-[0_1px_4px_rgba(0,0,0,0.03)] overflow-hidden">
          {/* Tabs Bar: Showing Cities with official brand bottom border indicator */}
          <div className="flex items-center gap-6 sm:gap-8 px-5 sm:px-6 pt-3.5 border-b border-gray-200 overflow-x-auto scrollbar-none">
            <div className="text-xs sm:text-sm pb-3 font-bold text-[#1C1C1C] relative inline-block whitespace-nowrap cursor-default">
              Cities
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-official rounded-full" />
            </div>
          </div>

          {/* Links Grid: 4 columns matching screenshot */}
          <div className="p-5 sm:p-6">
            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-6 gap-y-3.5 sm:gap-y-4">
              {visibleItems.map((item, idx) => (
                <li key={item.url + idx} className="min-w-0">
                  <Link
                    href={item.url}
                    className="block truncate text-xs sm:text-sm text-gray-700 underline decoration-gray-300 underline-offset-2 hover:text-[#1C1C1C] hover:decoration-official transition-colors"
                    title={item.name}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Show More / Show Less Toggle matching screenshot */}
          {remainingCount > 0 && (
            <div className="border-t border-gray-100 px-5 py-3.5 sm:px-6 bg-gray-50/40">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1C1C1C] hover:text-official transition-colors cursor-pointer group"
              >
                <span>
                  {showAll ? "Show Less" : `Show More (${remainingCount})`}
                </span>
                {showAll ? (
                  <HiChevronUp className="w-4 h-4 text-gray-500 group-hover:text-official transition-colors" />
                ) : (
                  <HiChevronDown className="w-4 h-4 text-gray-500 group-hover:text-official transition-colors" />
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
