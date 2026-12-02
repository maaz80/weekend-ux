"use client";

import React from "react";

// Instant built-in SVG paths for high-frequency social & UI icons
// Eliminates network latency and requires 0 KB external bundle.
const BUILTIN_SVGS = {
     facebook: {
          viewBox: "0 0 24 24",
          path: <path fill="currentColor" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
     },
     instagram: {
          viewBox: "0 0 24 24",
          path: <path fill="currentColor" d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
     },
     linkedin: {
          viewBox: "0 0 24 24",
          path: <path fill="currentColor" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
     },
     youtube: {
          viewBox: "0 0 24 24",
          path: <path fill="currentColor" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
     },
     x: {
          viewBox: "0 0 24 24",
          path: <path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
     },
     whatsapp: {
          viewBox: "0 0 24 24",
          path: <path fill="currentColor" d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
     },
     threads: {
          viewBox: "0 0 24 24",
          path: <path fill="currentColor" d="M12.186 24h-.007C5.462 23.978 0 18.544 0 11.864 0 5.21 5.46.022 12.18.022c6.604 0 11.968 4.982 12.012 11.393-.017 6.448-5.385 11.597-12.006 12.585zm-.006-2.222c5.385-.819 9.774-4.996 9.789-10.373-.036-5.18-4.364-9.182-9.789-9.182-5.466 0-9.96 4.25-9.96 9.641 0 5.419 4.488 9.914 9.96 9.914zm3.87-8.15c-.205-.12-.423-.223-.654-.31a6.446 6.446 0 0 0 .153-1.415c0-2.825-1.954-4.887-4.838-4.887-3.056 0-5.148 2.257-5.148 5.453 0 3.296 2.215 5.453 5.422 5.453 2.138 0 3.865-1.012 4.492-2.616l-1.97-.887c-.368.966-1.395 1.579-2.522 1.579-1.91 0-3.21-1.282-3.21-3.529 0-2.148 1.258-3.53 3.018-3.53 1.593 0 2.658 1.096 2.658 2.69 0 .428-.063.855-.17 1.254-1.222-.294-2.735-.386-3.876.326-1.077.674-1.611 1.777-1.611 2.977 0 1.838 1.341 3.076 3.125 3.076 1.705 0 2.875-1.066 3.376-2.193.37.247.784.444 1.235.584l.52-1.986zm-5.013 1.166c.642 0 1.306.132 1.889.378-.17 1.203-1.026 1.879-1.988 1.879-.906 0-1.572-.56-1.572-1.43 0-.895.731-1.427 1.671-1.427z" />
     },
     chevronup: {
          viewBox: "0 0 24 24",
          path: <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="m18 15-6-6-6 6" />
     },
     chevrondown: {
          viewBox: "0 0 24 24",
          path: <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="m6 9 6 6 6-6" />
     }
};

// Aliases mapping legacy React-Icons component names and platform names to builtin keys or Iconify names
const ICON_ALIASES = {
     // Facebook
     sifacebook: "facebook",
     fafacebook: "facebook",
     fafacebookf: "facebook",
     facebook: "facebook",

     // Instagram
     fainstagram: "instagram",
     instagram: "instagram",

     // LinkedIn
     falinkedin: "linkedin",
     falinkedinin: "linkedin",
     linkedin: "linkedin",

     // YouTube
     siyoutube: "youtube",
     fayoutube: "youtube",
     youtube: "youtube",

     // X / Twitter
     faxtwitter: "x",
     fatwitter: "x",
     ritwitterxline: "x",
     ritwitterxfill: "x",
     x: "x",
     twitter: "x",

     // WhatsApp
     fawhatsapp: "whatsapp",
     whatsapp: "whatsapp",

     // Threads
     fathreads: "threads",
     threads: "threads",

     // Chevron
     bschevronup: "chevronup",
     fichevronup: "chevronup",
     fichevrondown: "chevrondown"
};

function resolveIconConfig(iconName, fallbackIconName) {
     const candidate = (iconName || fallbackIconName || "").trim();
     if (!candidate) return null;

     // 1. Direct Image or SVG URL (Cloudinary, /images/..., http(s)://...)
     if (/^(https?:|\/)/i.test(candidate)) {
          return { type: "url", src: candidate };
     }

     // 2. Normalized check against built-in instant SVGs
     const cleanKey = candidate.toLowerCase().replace(/[^a-z0-9:-]/g, "");
     const mappedBuiltin = ICON_ALIASES[cleanKey];
     if (mappedBuiltin && BUILTIN_SVGS[mappedBuiltin]) {
          return { type: "builtin", data: BUILTIN_SVGS[mappedBuiltin] };
     }
     if (BUILTIN_SVGS[cleanKey]) {
          return { type: "builtin", data: BUILTIN_SVGS[cleanKey] };
     }

     // 3. Iconify format or generic icon (e.g. "mdi:whatsapp", "fa6-brands:instagram", "simple-icons:threads")
     let iconifyId = candidate;
     if (!candidate.includes(":") && candidate.includes("/")) {
          iconifyId = candidate.replace("/", ":");
     } else if (!candidate.includes(":")) {
          // Attempt standard fa6-brands or mdi prefix if bare name
          iconifyId = `fa6-brands:${candidate.toLowerCase()}`;
     }

     return {
          type: "iconify",
          src: `https://api.iconify.design/${encodeURIComponent(iconifyId)}.svg?color=currentColor`,
          alt: candidate
     };
}

export default function DynamicReactIcon({
     iconName,
     fallbackIconName,
     size = 20,
     className = "",
     style = {},
     ...props
}) {
     const config = resolveIconConfig(iconName, fallbackIconName);
     if (!config) return null;

     const pixelSize = typeof size === "number" ? `${size}px` : size;

     // 1. Render Instant Builtin SVG (Zero network, zero bundle)
     if (config.type === "builtin") {
          return (
               <svg
                    viewBox={config.data.viewBox}
                    width={size}
                    height={size}
                    className={`inline-block align-middle shrink-0 ${className}`}
                    style={{ width: pixelSize, height: pixelSize, ...style }}
                    aria-hidden="true"
                    {...props}
               >
                    {config.data.path}
               </svg>
          );
     }

     // 2. Render Direct Image URL (PNG, JPG, WebP)
     if (config.type === "url" && /\.(png|jpe?g|webp|gif)($|\?)/i.test(config.src)) {
          return (
               <img
                    src={config.src}
                    alt={iconName || "icon"}
                    width={typeof size === "number" ? size : undefined}
                    height={typeof size === "number" ? size : undefined}
                    className={`inline-block object-contain align-middle shrink-0 ${className}`}
                    style={{ width: pixelSize, height: pixelSize, ...style }}
                    loading="lazy"
                    aria-hidden="true"
                    {...props}
               />
          );
     }

     // 3. Render On-Demand SVG via CSS mask so it smoothly inherits currentColor & hover states
     const svgUrl = config.src;
     return (
          <span
               className={`inline-block align-middle shrink-0 ${className}`}
               style={{
                    width: pixelSize,
                    height: pixelSize,
                    backgroundColor: "currentColor",
                    maskImage: `url("${svgUrl}")`,
                    maskRepeat: "no-repeat",
                    maskPosition: "center",
                    maskSize: "contain",
                    WebkitMaskImage: `url("${svgUrl}")`,
                    WebkitMaskRepeat: "no-repeat",
                    WebkitMaskPosition: "center",
                    WebkitMaskSize: "contain",
                    ...style
               }}
               aria-hidden="true"
               {...props}
          />
     );
}
