"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useHomeData } from "@/context/HomeDataContext";
import { extractLocationCities } from "@/utils/locations";
import styles from "./MoreLocationLinks.module.css";

export default function MoreLocationLinks({ currentSlug = "", bottomPadding = "pb-10 md:pb-14" }) {
  const { locationsData } = useHomeData() || {};

  // Extract cities exclusively from location pages configured for the site / footer
  const cityLinks = useMemo(
    () => extractLocationCities(locationsData, { excludeSlug: currentSlug }),
    [locationsData, currentSlug]
  );

  if (!cityLinks || cityLinks.length === 0) {
    return null;
  }

  return (
    <section className={`bg-[#FAF8F2]/60 px-4 pt-10 ${bottomPadding} sm:px-6 md:px-3 md:pt-14 font-urbanist border-t border-[#EDE9DC]/80`}>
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
