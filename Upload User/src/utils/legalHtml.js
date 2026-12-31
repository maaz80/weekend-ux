const GENERIC_LINK_TEXTS = new Set([
     "",
     "click here",
     "click this",
     "here",
     "more",
     "read more",
     "learn more",
     "link",
     "this",
     "this link",
     "this page",
     "website",
     "page",
]);

const KNOWN_ROUTE_LABELS = {
     "/": "Weekend UX Website",
     "/contact-us": "Weekend UX Contact Us",
     "/privacy-policy": "Weekend UX Privacy Policy",
     "/terms-and-conditions-enrolment": "Weekend UX Terms & Conditions",
     "/disclaimer": "Weekend UX Disclaimer",
     "/courses": "Weekend UX Courses",
     "/blog": "Weekend UX Blog",
     "/about-us": "Weekend UX About Us",
     "/jobs": "Weekend UX Jobs",
     "/corporate-training": "Weekend UX Corporate Training",
     "/free-resources": "Weekend UX Free Resources",
     "/hire-from-us": "Hire From Weekend UX",
};

function toDescriptiveLabel(rawHref, fallbackText = "") {
     const candidate = (rawHref || fallbackText || "").trim();
     if (!candidate || /^mailto:/i.test(candidate) || /^tel:/i.test(candidate)) {
          return fallbackText || "Contact Weekend UX";
     }

     let parsedUrl = null;
     try {
          parsedUrl = candidate.startsWith("/")
               ? new URL(candidate, "https://www.weekendux.in")
               : new URL(/^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`);
     } catch {
          return fallbackText || "Weekend UX Page";
     }

     const host = parsedUrl.hostname.replace(/^www\./i, "").toLowerCase();
     const cleanPath = parsedUrl.pathname.replace(/\/+$/, "") || "/";

     if (host === "weekendux.in") {
          if (KNOWN_ROUTE_LABELS[cleanPath]) {
               return KNOWN_ROUTE_LABELS[cleanPath];
          }
          const slugLabel = cleanPath
               .split("/")
               .filter(Boolean)
               .pop()
               ?.replace(/[-_]+/g, " ")
               .replace(/\b\w/g, (ch) => ch.toUpperCase());
          return slugLabel ? `Weekend UX ${slugLabel}` : "Weekend UX Website";
     }

     return `Visit ${host}`;
}

/**
 * Replaces non-descriptive link text (raw URLs or generic phrases like "click here")
 * in CMS-authored legal HTML with clear, descriptive anchor text for SEO & accessibility.
 */
export function normalizeLegalHtmlLinks(html) {
     if (typeof html !== "string" || !html) return html || "";

     return html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (fullMatch, attrs, innerHtml) => {
          const visibleText = innerHtml.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
          const normalized = visibleText.toLowerCase();
          const isRawUrl = /^(https?:\/\/|www\.)\S+$/i.test(visibleText);
          const isGeneric = GENERIC_LINK_TEXTS.has(normalized);

          if (!isRawUrl && !isGeneric) {
               return fullMatch;
          }

          const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
          const href = hrefMatch ? (hrefMatch[1] || hrefMatch[2] || hrefMatch[3] || "") : "";
          const descriptiveText = toDescriptiveLabel(href, visibleText);

          return `<a${attrs}>${descriptiveText}</a>`;
     });
}
