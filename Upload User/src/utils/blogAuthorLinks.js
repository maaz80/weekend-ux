/**
 * Normalizes an external or root-relative URL while rejecting unsafe schemes.
 */
export function normalizeExternalUrl(raw = "") {
     const trimmed = String(raw || "").trim();
     if (!trimmed) return "";
     if (/^https?:\/\//i.test(trimmed)) return trimmed;
     if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return "";
     if (trimmed.startsWith("/")) return trimmed;
     return `https://${trimmed}`;
}

/**
 * Resolves the author's LinkedIn URL.
 */
export function getAuthorLinkedinUrl(author) {
     if (!author) return "";
     return normalizeExternalUrl(author.linkedin || author.linkedinUrl || "");
}

/**
 * Resolves the reviewer's LinkedIn URL, falling back to profileLink if it points to LinkedIn.
 */
export function getReviewerLinkedinUrl(reviewer) {
     if (!reviewer) return "";
     const explicit = normalizeExternalUrl(reviewer.linkedin || reviewer.linkedinUrl || "");
     if (explicit) return explicit;
     const profileLink = normalizeExternalUrl(reviewer.profileLink || "");
     return /linkedin\.com/i.test(profileLink) ? profileLink : "";
}

/**
 * Resolves the reviewer's general profile URL.
 */
export function getReviewerProfileUrl(reviewer) {
     if (!reviewer) return "";
     return normalizeExternalUrl(reviewer.profileLink || "");
}
