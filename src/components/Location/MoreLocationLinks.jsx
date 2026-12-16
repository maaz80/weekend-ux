"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useHomeData } from "@/context/HomeDataContext";
import styles from "./MoreLocationLinks.module.css";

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

  if (!cityLinks || cityLinks.length === 0) {
    return null;
  }

  return (
    <section className="bg-[#FAF8F2]/60 px-4 pt-10 pb-35 sm:px-6 md:px-3 md:pt-14 md:pb-70 font-urbanist border-t border-[#EDE9DC]/80">
      <div className="custom-width mx-auto text-left">
        {/* Multicolor Heading */}
        <h2 className="font-Oswald h2-section-title text-neutral font-medium text-left">
          Explore More{" "}
          <span className="italic text-official font-semibold">
            UI UX Courses
          </span>{" "}
          by Locations
        </h2>

        {/* Subheading */}
        <p className={styles.subheading}>
          Browse city-wise UI/UX design training programs with live mentorship, real projects, and placement support.
        </p>

        {/* Left-aligned Grid (6 per line on desktop) with Clean Gaps & Dividers */}
        <nav aria-label="Explore More UI UX Courses by Locations" className={styles.nav}>
          <ul className={styles.grid}>
            {cityLinks.map((item, idx) => {
              const isLastItem = idx === cityLinks.length - 1;
              return (
                <li key={item.url + idx} className={styles.item}>
                  <Link
                    href={item.url}
                    title={item.name}
                    className={styles.link}
                  >
                    {item.name}
                  </Link>
                  {!isLastItem && (
                    <span
                      aria-hidden="true"
                      className={styles.divider}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </section>
  );
}
