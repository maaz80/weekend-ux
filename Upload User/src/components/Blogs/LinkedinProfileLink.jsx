"use client";

import { FaLinkedinIn } from "react-icons/fa6";

/**
 * Renders an accessible LinkedIn profile icon link when a valid URL is provided.
 */
export default function LinkedinProfileLink({ href, name = "Profile", size = "md", className = "" }) {
    if (!href) return null;

    const sizeClasses =
        size === "sm"
            ? "h-6 w-6 rounded-[5px] text-xs"
            : "h-8 w-8 rounded-[6px] text-sm";

    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${name} on LinkedIn`}
            title={`${name} on LinkedIn`}
            className={`shrink-0 inline-flex items-center justify-center bg-[#1C1C1C] text-[#F7D10A] hover:bg-official hover:text-[#1C1C1C] transition-colors shadow-xs ${sizeClasses} ${className}`.trim()}
        >
            <FaLinkedinIn aria-hidden="true" />
        </a>
    );
}
