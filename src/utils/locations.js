export const DEFAULT_LOCATIONS = [
  {
    _id: "loc-1",
    title: "Explore UI UX Course by Location",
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

export function getCityFromLocation(item) {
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

export function extractLocationCities(locationsData, { excludeSlug = "" } = {}) {
  const locations = (Array.isArray(locationsData) && locationsData.length > 0)
    ? locationsData
    : DEFAULT_LOCATIONS;

  const allItems = locations.flatMap((group) => (Array.isArray(group?.items) ? group.items : []));
  const mergedMap = new Map();

  allItems.forEach((item) => {
    const slug = item?.hero?.[0]?.slug || item?.slug;
    if (!slug) return;
    const cleanSlug = slug.replace(/^\/location\//, "").replace(/^\/|\/$/g, "");
    if (!cleanSlug || mergedMap.has(cleanSlug)) return;

    mergedMap.set(cleanSlug, {
      name: getCityFromLocation(item),
      url: `/location/${cleanSlug}`,
      slug: cleanSlug,
    });
  });

  const cleanCurrent = (excludeSlug || "").replace(/^\/location\//, "").replace(/^\/|\/$/g, "");
  const results = Array.from(mergedMap.values());
  return cleanCurrent ? results.filter((c) => c.slug !== cleanCurrent) : results;
}
