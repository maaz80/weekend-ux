"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { FiSearch, FiChevronDown, FiMenu, FiX } from "react-icons/fi";
import Image from "next/image";
import dynamic from "next/dynamic";
import ProgramModalContent from "./Home/OurPrograms/ProgramModalContent";
import Link from "next/link";
import Button from "./ui/Button";
import ComingSoonBadge, { isComingSoonPath } from "@/components/ui/ComingSoonBadge";
import OptimizedImage, { getOptimizedCloudinaryUrl } from "@/components/ui/OptimizedImage";
import Logo from "@/app/assets/weekend-ux-logo.webp";
const AuthModal = dynamic(
     () => import("./AuthModal"),
     { ssr: false }
);
const LmsAuthModal = dynamic(
     () => import("./Lms/LmsAuthModal"),
     { ssr: false }
);
import { useHomeData } from "@/context/HomeDataContext";
import { useUserAuth } from "@/context/UserAuthContext";
import { useLmsAuth } from "@/context/LmsAuthContext";
import { getCurrentUser, logoutUser, getUserToken } from "@/utils/auth.js";
import ObfuscatedEmail from "@/components/ui/ObfuscatedEmail";
import DynamicReactIcon from "@/components/ui/DynamicReactIcon";
import { FaEnvelope, FaPhoneAlt } from "react-icons/fa";

const DEFAULT_TOP_BAR = {
     phone: "+91 9599272764",
     email: "info@weekendux.in",
     socials: [
          { icon: "SiFacebook", platform: "facebook", path: "https://www.facebook.com/weekendux/" },
          { icon: "FaInstagram", platform: "instagram", path: "https://www.instagram.com/weekendux1/" },
          { icon: "FaLinkedinIn", platform: "linkedin", path: "https://www.linkedin.com/in/weekend-ux-7b03212a8/" },
          { icon: "SiYoutube", platform: "youtube", path: "https://www.youtube.com/" },
          { icon: "FaXTwitter", platform: "x", path: "https://x.com/" }
     ]
};
const DEFAULT_MAIN_LINKS = [
     { label: "Home", href: "/" },
     { label: "About Us", href: "/about-us" },
     { label: "Blogs", href: "/blog" },
     { label: "Contact Us", href: "/contact-us" }
];
const LEGACY_TOP_BAR_ICONS = {
     facebook: "SiFacebook",
     instagram: "FaInstagram",
     linkedin: "FaLinkedinIn",
     youtube: "SiYoutube",
     x: "FaXTwitter",
     tiktok: "FaTiktok",
     whatsapp: "FaWhatsapp",
     pinterest: "FaPinterest",
     telegram: "FaTelegram",
     threads: "FaThreads"
};
function TopBarSocialLink({ social }) {
     const name = social.iconName;

     return (
          <a
               href={social.path}
               target="_blank"
               rel="noopener noreferrer"
               aria-label={`${name} social link`}
               className="hover:opacity-80 hover:-translate-y-0.5 transition-all duration-200"
          >
               <DynamicReactIcon iconName={name} size={14} className="md:w-4 md:h-4" aria-hidden="true" />
          </a>
     );
}

function NavbarDestinationLink({ href, className, onClick, children }) {
     const destination = typeof href === "string" && href.trim() ? href.trim() : "/coming-soon";
     if (/^https?:\/\//i.test(destination)) {
          return (
               <a href={destination} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>
                    {children}
               </a>
          );
     }

     return (
          <Link href={destination} prefetch={false} className={className} onClick={onClick}>
               {children}
          </Link>
     );
}

const Navbar = ({ initialMenuOpen = false, initialSearchOpen = false }) => {
     const { navbarData, coursesData } = useHomeData();
     const router = useRouter();
     const pathname = usePathname();
     const [isMenuOpen, setIsMenuOpen] = useState(initialMenuOpen);
     const [suggestedResults, setSuggestedResults] = useState([]);
     const [isSearchOpen, setIsSearchOpen] = useState(initialSearchOpen);
     const [isCoursesModalOpen, setIsCoursesModalOpen] = useState(false);
     const [isMoreButtonLight, setIsMoreButtonLight] = useState(false);
     const [user, setUser] = useState(null);
     const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
     const [isLmsAuthModalOpen, setIsLmsAuthModalOpen] = useState(false);
     const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
     const [searchQuery, setSearchQuery] = useState("");
     const [searchResults, setSearchResults] = useState([]);
     const [isLoginNeutral, setIsLoginNeutral] = useState(false);
     const desktopSearchRef = useRef(null);
     const mobileSearchRef = useRef(null);

     const hoverTimeoutRef = useRef(null);

     const startCloseTimeout = () => {
          if (window.innerWidth >= 768) {
               if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
               hoverTimeoutRef.current = setTimeout(() => {
                    setIsCoursesModalOpen(false);
               }, 200);
          }
     };

     const clearCloseTimeout = () => {
          if (window.innerWidth >= 768) {
               if (hoverTimeoutRef.current) {
                    clearTimeout(hoverTimeoutRef.current);
                    hoverTimeoutRef.current = null;
               }
               setIsCoursesModalOpen(true);
          }
     };

     useEffect(() => {
          return () => {
               if (hoverTimeoutRef.current) {
                    clearTimeout(hoverTimeoutRef.current);
               }
          };
     }, []);

     useEffect(() => {
          const token = getUserToken();
          if (token) {
               getCurrentUser().then((userData) => {
                    if (userData) {
                         setUser(userData);
                    }
               });
          }
     }, []);

     useEffect(() => {
          if (!isUserDropdownOpen) return;
          const closeDropdown = () => setIsUserDropdownOpen(false);
          document.addEventListener("click", closeDropdown);
          return () => document.removeEventListener("click", closeDropdown);
     }, [isUserDropdownOpen]);

     useEffect(() => {
          const handleOpenAuth = () => setIsAuthModalOpen(true);
          const handleOpenLmsAuth = () => setIsLmsAuthModalOpen(true);
          window.addEventListener("openAuthModal", handleOpenAuth);
          window.addEventListener("openLmsAuthModal", handleOpenLmsAuth);
          return () => {
               window.removeEventListener("openAuthModal", handleOpenAuth);
               window.removeEventListener("openLmsAuthModal", handleOpenLmsAuth);
          };
     }, []);

     const { user: authUser, refreshUser, logout: authLogout } = useUserAuth();
     const { isLmsAuthenticated } = useLmsAuth();
     const isLmsRoute = pathname === "/lms" || pathname?.startsWith("/lms/");

     useEffect(() => {
          setUser(authUser || null);
     }, [authUser]);

     const currentUser = user || authUser;
     const isDashboard = pathname?.startsWith("/dashboard") || pathname?.startsWith("/jobs");
     const isCompleteProfile = pathname === "/complete-profile" || pathname?.startsWith("/complete-profile");

     const handleAuthSuccess = async () => {
          const userData = await refreshUser();
          if (userData) {
               setUser(userData);
          }
     };

     const handleSearchSubmit = (e) => {
          if (e) e.preventDefault();
          if (searchQuery.trim()) {
               router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
               setSearchQuery("");
               setIsSearchOpen(false);
          }
     };

     const getCourseList = (data) => {
          if (!data) return [];
          if (Array.isArray(data)) return data.filter((c) => c?.enabled !== false);
          if (Array.isArray(data.course)) return data.course.filter((c) => c?.enabled !== false);
          if (Array.isArray(data.courses)) return data.courses.filter((c) => c?.enabled !== false);
          if (Array.isArray(data.data)) return data.data.filter((c) => c?.enabled !== false);
          return [];
     };

     useEffect(() => {
          const query = searchQuery.trim().toLowerCase();
          const allCourses = getCourseList(coursesData);

          if (query.length >= 1 && allCourses.length > 0) {
               // Direct Matches
               const direct = allCourses.filter(course =>
                    course.title?.toLowerCase().includes(query) ||
                    course.category?.toLowerCase().includes(query) ||
                    course.overview?.toLowerCase().includes(query) ||
                    course.slug?.toLowerCase().includes(query) ||
                    course.seotitle?.toLowerCase().includes(query) ||
                    (course.chapter && Array.isArray(course.chapter) && course.chapter.some(ch =>
                         ch.chaptername?.toLowerCase().includes(query) ||
                         (ch.lessons && Array.isArray(ch.lessons) && ch.lessons.some(les => les.lessonname?.toLowerCase().includes(query)))
                    ))
               );
               setSearchResults(direct);

               // Related Matches (Same Category, but not in direct matches)
               const directCategories = [...new Set(direct.map(c => c.category).filter(Boolean))];
               if (directCategories.length > 0) {
                    const related = allCourses.filter(course =>
                         directCategories.includes(course.category) &&
                         !direct.some(d => (d._id && d._id === course._id) || (d.slug && d.slug === course.slug))
                    );
                    setSuggestedResults(related);
               } else {
                    setSuggestedResults([]);
               }
          } else {
               setSearchResults([]);
               setSuggestedResults([]);
          }
     }, [searchQuery, coursesData]);

     useEffect(() => {
          const handleClickOutside = (e) => {
               if (
                    (desktopSearchRef.current && !desktopSearchRef.current.contains(e.target)) &&
                    (mobileSearchRef.current && !mobileSearchRef.current.contains(e.target))
               ) {
                    setSearchQuery("");
               }
          };
          document.addEventListener("click", handleClickOutside);
          return () => document.removeEventListener("click", handleClickOutside);
     }, []);

     const dropdownLabel = navbarData?.dropdownName && navbarData.dropdownName.trim()
          ? navbarData.dropdownName.trim()
          : "All Courses";

     const searchPlaceholderLabel = navbarData?.searchPlaceholder && navbarData.searchPlaceholder.trim()
          ? navbarData.searchPlaceholder.trim()
          : "What do you want to learn?";

     const loginLabel = navbarData?.loginButtonName && navbarData.loginButtonName.trim()
          ? navbarData.loginButtonName.trim()
          : "Login";

     const hasLogoImage = navbarData?.logo?.image && navbarData.logo.image.trim();

     const moreTitle = navbarData?.moreItems?.title || "More";
     const moreItemsDropdownList = navbarData?.moreItems?.dropdown_items || [];
     const topBarSettings = { ...DEFAULT_TOP_BAR, ...(navbarData?.topBar || {}) };
     const topBarSocials = (Array.isArray(topBarSettings.socials) ? topBarSettings.socials : DEFAULT_TOP_BAR.socials)
          .filter((social) => social && typeof social.path === "string" && social.path.trim())
          .map((social) => ({
               ...social,
               iconName: typeof social.icon === "string" && social.icon.trim()
                    ? social.icon.trim()
                    : LEGACY_TOP_BAR_ICONS[social.platform] || (typeof social.platform === "string" ? social.platform : "")
          }))
          .filter((social) => social.iconName);
     const mainLinks = Array.isArray(navbarData?.mainLinks)
          ? navbarData.mainLinks.filter((link) => link && typeof link.label === "string" && link.label.trim() && typeof link.href === "string" && link.href.trim())
          : DEFAULT_MAIN_LINKS;

     const normalizedPathname = pathname ? (pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname) : "/";
     const isLinkActive = (href) => {
          if (!href) return false;
          const normalizedHref = href.length > 1 ? href.replace(/\/$/, "") : href;
          if (normalizedHref === "/") {
               return normalizedPathname === "/";
          }
          return normalizedPathname === normalizedHref || normalizedPathname.startsWith(`${normalizedHref}/`);
     };

     useEffect(() => {
          const isDarkThemePage = pathname === "/coming-soon" || pathname === "/studio";

          const routeSectionIds = pathname === "/"
               ? ["home-hero", "home-philosophy"]
               : pathname === "/about-us"
                    ? ["about-hero"]
                    : pathname === "/courses"
                         ? ["courses-hero"]
                         : ["coming-soon-hero", "not-found-hero"];

          // Track all observed sections (route-based + data-attribute-based)
          const observedSections = new Set();

          const getAllSections = () => {
               const explicitSections = Array.from(
                    document.querySelectorAll("[data-navbar-light='true'], [data-navbar-light-section='true']")
               ).filter((el) => el instanceof HTMLElement);

               const routeSections = routeSectionIds
                    .map((id) => document.getElementById(id))
                    .filter(Boolean);

               return [...routeSections, ...explicitSections];
          };

          const checkVisibility = () => {
               const hasDarkSection = Boolean(
                    document.getElementById("not-found-hero") ||
                    document.getElementById("coming-soon-hero") ||
                    isDarkThemePage
               );
               const allSections = getAllSections();
               const isVisible = allSections.some((section) => {
                    const rect = section.getBoundingClientRect();
                    return rect.top < window.innerHeight * 0.8 && rect.bottom > 0;
               });
               setIsMoreButtonLight(hasDarkSection || isVisible);
          };

          const intersectionObserver = new IntersectionObserver(() => {
               checkVisibility();
          }, { threshold: 0.2 });

          const startObserving = () => {
               const allSections = getAllSections();
               allSections.forEach((section) => {
                    if (!observedSections.has(section)) {
                         observedSections.add(section);
                         intersectionObserver.observe(section);
                    }
               });
          };

          // MutationObserver to detect dynamically added data-navbar-light sections
          const mutationObserver = new MutationObserver(() => {
               startObserving();
               checkVisibility();
          });

          mutationObserver.observe(document.body, {
               childList: true,
               subtree: true,
               attributes: true,
               attributeFilter: ["data-navbar-light", "data-navbar-light-section"],
          });

          // Initial setup
          if (isDarkThemePage) {
               setIsMoreButtonLight(true);
          }

          startObserving();
          checkVisibility();

          let ticking = false;
          let rafId = null;

          const onScroll = () => {
               if (!ticking) {
                    ticking = true;
                    rafId = requestAnimationFrame(() => {
                         checkVisibility();
                         ticking = false;
                    });
               }
          };

          window.addEventListener("scroll", onScroll, { passive: true });
          window.addEventListener("resize", checkVisibility);

          return () => {
               if (rafId) cancelAnimationFrame(rafId);
               intersectionObserver.disconnect();
               mutationObserver.disconnect();
               window.removeEventListener("scroll", onScroll);
               window.removeEventListener("resize", checkVisibility);
          };
     }, [pathname]);

     // Observe .button-neutral sections to toggle Login button style
     useEffect(() => {
          const neutralSections = Array.from(
               document.querySelectorAll(".button-neutral")
          ).filter((el) => el instanceof HTMLElement);

          if (neutralSections.length === 0) {
               setIsLoginNeutral(false);
               return;
          }

          const observer = new IntersectionObserver(
               (entries) => {
                    const anyVisible = entries.some((entry) => entry.isIntersecting);
                    // Re-check all observed elements since entries may be partial
                    if (anyVisible) {
                         setIsLoginNeutral(true);
                    } else {
                         // Verify none of the sections are intersecting
                         const stillVisible = neutralSections.some((section) => {
                              const rect = section.getBoundingClientRect();
                              return rect.top < 80 && rect.bottom > 0;
                         });
                         setIsLoginNeutral(stillVisible);
                    }
               },
               { threshold: 0, rootMargin: "-0px 0px -70% 0px" }
          );

          neutralSections.forEach((section) => observer.observe(section));

          return () => {
               observer.disconnect();
          };
     }, [pathname]);

     useEffect(() => {
          const html = document.documentElement;
          if (isCoursesModalOpen || isMenuOpen) {
               const scrollBarWidth = window.innerWidth - html.clientWidth;
               html.style.overflow = "hidden";
               html.style.paddingRight = `${scrollBarWidth}px`;
          } else {
               html.style.overflow = "";
               html.style.paddingRight = "";
          }
          return () => {
               html.style.overflow = "";
               html.style.paddingRight = "";
          };
     }, [isCoursesModalOpen, isMenuOpen]);

     const [prevInitialMenuOpen, setPrevInitialMenuOpen] = useState(initialMenuOpen);
     if (initialMenuOpen !== prevInitialMenuOpen) {
          setIsMenuOpen(initialMenuOpen);
          setPrevInitialMenuOpen(initialMenuOpen);
     }

     const [prevInitialSearchOpen, setPrevInitialSearchOpen] = useState(initialSearchOpen);
     if (initialSearchOpen !== prevInitialSearchOpen) {
          setIsSearchOpen(initialSearchOpen);
          setPrevInitialSearchOpen(initialSearchOpen);
     }

     if (isLmsRoute || isLmsAuthenticated) {
          return null;
     }

     return (
          <>
               <div className="font-Barlow fixed w-full top-0 z-99999">
                    {/* Top Bar - Hidden on Dashboard */}
                    {!isDashboard && !isCompleteProfile && topBarSettings.enabled !== false && (
                         <div className="w-full bg-official text-neutral py-1.5 md:py-2 text-[11px] md:text-[13px] font-semibold border-b border-zinc-950/10 relative z-50">
                              <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 flex-row max-md:flex-col px-3 md:px-6 pb-0.5 md:pb-0">
                                   <div className="flex items-center gap-4 md:gap-6">
                                        {topBarSettings.phone?.trim() && (
                                             <a href={`tel:${topBarSettings.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                                                  <FaPhoneAlt size={12} className="md:w-3.5 md:h-3.5" aria-hidden="true" />
                                                  <span>{topBarSettings.phone}</span>
                                             </a>
                                        )}
                                        {topBarSettings.email?.trim() && (
                                             <ObfuscatedEmail email={topBarSettings.email} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                                                  <FaEnvelope size={12} className="md:w-3.5 md:h-3.5" aria-hidden="true" />
                                                  <span>{topBarSettings.email}</span>
                                             </ObfuscatedEmail>
                                        )}
                                   </div>
                                   <div className="flex items-center gap-4 md:gap-5">
                                        {topBarSocials.map((social, index) => (
                                             <TopBarSocialLink key={`${social.iconName}-${index}`} social={social} />
                                        ))}
                                        <button
                                             type="button"
                                             onClick={() => setIsLmsAuthModalOpen(true)}
                                             className={`cursor-pointer hover:opacity-80 hover:underline underline-offset-4 transition-all whitespace-nowrap ${
                                                  topBarSocials.length > 0 ? "pl-3 md:pl-4 border-l border-neutral/25" : ""
                                             }`}
                                        >
                                             LMS Login
                                        </button>
                                   </div>
                              </div>
                         </div>
                    )}

                    <nav className={`w-full backdrop-blur-xl transition-colors ${isDashboard || isCompleteProfile ? "bg-white/95 border-b border-zinc-200/80 shadow-xs" : ""}`}>
                         {/* MAIN NAVBAR */}
                         <div className="max-w-7xl mx-auto h-16 md:h-20 px-4 md:px-6 flex items-center justify-between">

                              {/* LEFT SIDE */}
                              <div className="flex items-center gap-3">

                                   {/* MOBILE MENU BUTTON */}
                                   {!isDashboard && !isCompleteProfile && (
                                        <button
                                             onClick={() => {
                                                  setIsMenuOpen(!isMenuOpen);
                                                  if (isSearchOpen) {
                                                       setIsSearchOpen(false);
                                                  }
                                             }}
                                             aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                                             className={`hidden max-md:flex items-center ${!isCompleteProfile && isMoreButtonLight ? "text-white" : "text-neutral"} hover:text-official/80 text-2xl transition-opacity duration-200 cursor-pointer`}
                                        >
                                             {isMenuOpen ? <FiX /> : <FiMenu />}
                                        </button>
                                   )}

                                   {/* LOGO */}
                                   <Link href="/" prefetch={false} className="flex items-center">
                                        {hasLogoImage ? (
                                             <OptimizedImage
                                                  src={navbarData.logo.image.trim()}
                                                  alt={navbarData.logo.alt && navbarData.logo.alt.trim() ? navbarData.logo.alt.trim() : "Logo"}
                                                  className="w-auto h-9 md:h-11 object-contain"
                                                  objectFit="contain"
                                                  sizes="140px"
                                                  width={60}
                                                  height={44}
                                             />
                                        ) : (
                                             <Image
                                                  src={Logo}
                                                  alt="weekend-ux-logo"
                                                  width={50}
                                                  height={40}
                                                  className="w-auto h-9 md:h-auto"
                                             />
                                        )}
                                   </Link>

                                   {/* DESKTOP CONTENT */}
                                   {!isDashboard && !isCompleteProfile && (
                                        <div className="hidden md:flex items-center gap-4 ml-4">
                                             {/* AI COURSES BUTTON */}
                                             <Button
                                                  variant="primary"
                                                  onClick={() => setIsCoursesModalOpen(true)}
                                                  onMouseEnter={clearCloseTimeout}
                                                  onMouseLeave={startCloseTimeout}
                                             >
                                                  {dropdownLabel}
                                             </Button>

                                             {/* SEARCH */}
                                             <div ref={desktopSearchRef} className="relative">
                                                  <form onSubmit={handleSearchSubmit} className="relative group">
                                                       <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl pointer-events-none transition-colors duration-300 group-hover:text-neutral" />
                                                       <input
                                                            type="text"
                                                            value={searchQuery}
                                                            onChange={(e) => setSearchQuery(e.target.value)}
                                                            placeholder={searchPlaceholderLabel}
                                                            className="w-70 h-11 pl-11 pr-4 rounded-md bg-white outline-none text-sm text-neutral border border-transparent group-hover:border-neutral/40 focus:border-official transition-all duration-300 placeholder:text-lg group-hover:placeholder:text-neutral-800 placeholder:transition-all placeholder:duration-300"
                                                       />
                                                  </form>

                                                  {/* Dropdown for search results with related suggestions */}
                                                  {searchQuery.trim().length >= 1 && (
                                                       <>
                                                            <style dangerouslySetInnerHTML={{
                                                                 __html: `
                                                                  .search-dropdown-scroll::-webkit-scrollbar {
                                                                       display: none !important;
                                                                  }
                                                             `}} />
                                                            <div
                                                                 className="absolute top-full mt-2 left-0 w-80 bg-white border border-zinc-200 rounded-md shadow-2xl overflow-y-auto max-h-87.5 z-999999 search-dropdown-scroll"
                                                                 style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                                                            >
                                                                 {searchResults.length > 0 || suggestedResults.length > 0 ? (
                                                                      <div className="flex flex-col">
                                                                           {/* Direct Matches Section */}
                                                                           {searchResults.length > 0 && (
                                                                                <div>
                                                                                     <div className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-zinc-400 bg-zinc-50 border-b border-zinc-100 text-left">
                                                                                          Matching Courses
                                                                                     </div>
                                                                                     <div className="divide-y divide-zinc-100">
                                                                                          {searchResults.map((course) => (
                                                                                               <Link prefetch={false}
                                                                                                    key={course._id || course.slug}
                                                                                                    href={`/courses/${course.slug || course._id}`}
                                                                                                    onClick={() => setSearchQuery("")}
                                                                                                    className="block px-4 py-3 hover:bg-zinc-50 transition-colors text-left group"
                                                                                               >
                                                                                                    <div className="flex items-center gap-3">
                                                                                                         {course.image && (
                                                                                                              <img
                                                                                                                   src={getOptimizedCloudinaryUrl(course.image, { width: 72, height: 72, quality: "50", format: "auto", crop: "fill" })}
                                                                                                                   alt="course-image"
                                                                                                                   width={36}
                                                                                                                   height={36}
                                                                                                                   loading="lazy"
                                                                                                                   decoding="async"
                                                                                                                   className="w-9 h-9 object-cover rounded-md bg-zinc-100 shrink-0"
                                                                                                              />
                                                                                                         )}
                                                                                                         <div className="flex-1 min-w-0">
                                                                                                              <div className="text-xs font-semibold text-neutral truncate line-clamp-1 group-hover:text-official transition-colors">
                                                                                                                   {course.title}
                                                                                                              </div>
                                                                                                              <div className="text-[10px] text-zinc-500 truncate line-clamp-1 mt-0.5 font-medium">
                                                                                                                   {course.category || "Design"} • {course.courselength || "12 Weeks"}
                                                                                                              </div>
                                                                                                         </div>
                                                                                                    </div>
                                                                                               </Link>
                                                                                          ))}
                                                                                     </div>
                                                                                </div>
                                                                           )}

                                                                           {/* Related Suggestions Section */}
                                                                           {suggestedResults.length > 0 && (
                                                                                <div>
                                                                                     <div className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-zinc-400 bg-zinc-50 border-y border-zinc-100 text-left">
                                                                                          Related Suggestions
                                                                                     </div>
                                                                                     <div className="divide-y divide-zinc-100">
                                                                                          {suggestedResults.slice(0, 4).map((course) => (
                                                                                               <Link prefetch={false}
                                                                                                    key={course._id || course.slug}
                                                                                                    href={`/courses/${course.slug || course._id}`}
                                                                                                    onClick={() => setSearchQuery("")}
                                                                                                    className="block px-4 py-3 hover:bg-zinc-50 transition-colors text-left group"
                                                                                               >
                                                                                                    <div className="flex items-center gap-3">
                                                                                                         {course.image && (
                                                                                                              <img
                                                                                                                   src={getOptimizedCloudinaryUrl(course.image, { width: 72, height: 72, quality: "50", format: "auto", crop: "fill" })}
                                                                                                                   alt="course-image"
                                                                                                                   width={36}
                                                                                                                   height={36}
                                                                                                                   loading="lazy"
                                                                                                                   decoding="async"
                                                                                                                   className="w-9 h-9 object-cover rounded-md bg-zinc-100 shrink-0"
                                                                                                              />
                                                                                                         )}
                                                                                                         <div className="flex-1 min-w-0">
                                                                                                              <div className="text-xs font-semibold text-neutral truncate line-clamp-1 group-hover:text-official transition-colors">
                                                                                                                   {course.title}
                                                                                                              </div>
                                                                                                              <div className="text-[10px] text-zinc-500 truncate line-clamp-1 mt-0.5 font-medium">
                                                                                                                   {course.category || "Design"} • {course.courselength || "12 Weeks"}
                                                                                                              </div>
                                                                                                         </div>
                                                                                                    </div>
                                                                                               </Link>
                                                                                          ))}
                                                                                     </div>
                                                                                </div>
                                                                           )}
                                                                      </div>
                                                                 ) : (
                                                                      <div className="px-4 py-6 text-center text-zinc-500 text-xs font-medium">
                                                                           No results found
                                                                      </div>
                                                                 )}
                                                            </div>
                                                       </>
                                                  )}
                                             </div>
                                        </div>
                                   )}
                              </div>

                              {/* RIGHT SIDE */}
                              <div className="flex items-center gap-4">
                                   {/* MOBILE SEARCH */}
                                   {!isDashboard && !isCompleteProfile && (
                                        <button
                                             onClick={() => {
                                                  setIsSearchOpen(!isSearchOpen);
                                                  if (isMenuOpen) {
                                                       setIsMenuOpen(false);
                                                  }
                                             }}
                                             aria-label={isSearchOpen ? "Close search" : "Open search"}
                                             className={`hidden max-md:flex items-center ${!isCompleteProfile && isMoreButtonLight ? "text-white" : "text-neutral"} hover:text-official/80 text-xl transition-opacity duration-200 cursor-pointer`}
                                        >
                                             {isSearchOpen ? <FiX className="text-lg" /> : <FiSearch />}
                                        </button>
                                   )}

                                   {!isDashboard && !isCompleteProfile && (
                                        <div className="hidden lg:flex items-center gap-8">
                                             {mainLinks.map(({ label, href }, index) => {
                                                  const isActive = isLinkActive(href);
                                                  return (
                                                       <Link prefetch={false}
                                                            key={`${href}-${index}`}
                                                            href={href}
                                                            className={`whitespace-nowrap text-sm font-medium transition-all duration-200 ${
                                                                 isMoreButtonLight ? "text-white" : "text-neutral"
                                                            } ${isActive ? "underline decoration-2 underline-offset-8 decoration-official" : "no-underline"}`}
                                                       >
                                                            {label}
                                                       </Link>
                                                  );
                                             })}
                                        </div>
                                   )}

                                   {!isDashboard && !isCompleteProfile && (
                                        <div
                                             className="relative hidden md:block group"
                                             onMouseEnter={() => setIsMenuOpen(false)}
                                        >
                                             {/* BUTTON */}
                                             <button className={`h-17 px-4 rounded-t-md flex items-center gap-2 text-sm transition-all duration-300 cursor-pointer ${!isCompleteProfile && isMoreButtonLight ? "text-white" : "text-neutral"} group-hover:bg-white group-hover:text-neutral!`}>
                                                  {moreTitle}
                                                  <FiChevronDown className={`text-base transition-all duration-300 group-hover:rotate-180 ${!isCompleteProfile && isMoreButtonLight ? "text-white" : "text-neutral"} group-hover:text-neutral!`} />
                                             </button>
                                             {/* DROPDOWN */}
                                             <div className="absolute top-17 right-0 w-[1200px] max-w-[min(90vw,calc(100vw-8rem))] p-6 bg-white border border-zinc-100/90 shadow-2xl opacity-0 invisible -translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 z-99999 rounded-b-xl before:absolute before:-top-3 before:left-0 before:w-full before:h-3">
                                                  <div
                                                       className={`grid gap-6 text-left ${
                                                            moreItemsDropdownList.length === 1
                                                                 ? "grid-cols-1"
                                                                 : moreItemsDropdownList.length === 2
                                                                 ? "grid-cols-2"
                                                                 : moreItemsDropdownList.length === 3
                                                                 ? "grid-cols-3"
                                                                 : "grid-cols-4"
                                                       }`}
                                                  >
                                                       {moreItemsDropdownList && moreItemsDropdownList.length > 0 ? (
                                                            moreItemsDropdownList.map((cat, catIdx) => (
                                                                 <div key={catIdx} className="flex flex-col min-w-0">
                                                                      <span className="text-[14px] font-bold uppercase tracking-wider text-neutral border-b border-zinc-100 pb-2 mb-3 truncate">
                                                                           {cat.title}
                                                                      </span>
                                                                      <div className="flex flex-col gap-2.5">
                                                                           {cat.items && cat.items.map((subItem, subIdx) => {
                                                                                const isSoon = isComingSoonPath(subItem.link);
                                                                                if (isSoon) {
                                                                                     return (
                                                                                          <span
                                                                                               key={subIdx}
                                                                                               aria-disabled="true"
                                                                                               className="block text-[15px] text-zinc-400 font-medium leading-snug cursor-not-allowed select-none"
                                                                                          >
                                                                                               {subItem.name}{" "}
                                                                                               <ComingSoonBadge className="ml-1 align-middle" />
                                                                                          </span>
                                                                                     );
                                                                                }
                                                                                return (
                                                                                     <NavbarDestinationLink
                                                                                          key={subIdx}
                                                                                          href={subItem.link}
                                                                                          className="text-[15px] text-zinc-600 hover:text-[#000] transition-colors font-medium leading-snug"
                                                                                     >
                                                                                          {subItem.name}
                                                                                     </NavbarDestinationLink>
                                                                                );
                                                                           })}
                                                                      </div>
                                                                 </div>
                                                            ))
                                                       ) : (
                                                            <Link prefetch={false}
                                                                 href="/courses"
                                                                 className="col-span-full flex items-center justify-center h-12 text-sm text-neutral font-semibold hover:text-official/80 transition"
                                                            >
                                                                 All Courses
                                                            </Link>
                                                       )}
                                                  </div>
                                             </div>
                                        </div>
                                   )}

                                   {/* DESKTOP BUTTON */}
                                   <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                                        {currentUser ? (
                                             <div className="relative">
                                                  <button
                                                       onClick={(e) => {
                                                            e.stopPropagation();
                                                            setIsUserDropdownOpen(!isUserDropdownOpen);
                                                       }}
                                                       className={`flex items-center gap-2 text-sm hover:text-official/80 transition-colors duration-300 cursor-pointer font-medium ${!isCompleteProfile && isMoreButtonLight ? "text-white" : "text-neutral"}`}
                                                  >
                                                       <div className="w-7 h-7 rounded-lg bg-official/20 text-official flex items-center justify-center font-bold text-xs shrink-0">
                                                            {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "U"}
                                                       </div>
                                                       <span>{currentUser.name}</span>
                                                       <FiChevronDown className={`text-base transition-all duration-300 ${isUserDropdownOpen ? "rotate-180" : ""} ${!isCompleteProfile && isMoreButtonLight ? "text-white" : "text-neutral"}`} />
                                                  </button>
                                                  {isUserDropdownOpen && (
                                                       <div className="absolute right-0 mt-2 w-52 rounded-xl bg-zinc-900 shadow-2xl p-2 border border-zinc-800 z-99999 flex flex-col font-Barlow animate-fadeIn">
                                                            <div className="px-3.5 py-2 border-b border-zinc-800/80 mb-1">
                                                                 <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
                                                                 {currentUser.email && <p className="text-[11px] text-zinc-400 truncate mt-0.5">{currentUser.email}</p>}
                                                            </div>
                                                            {!isCompleteProfile && (
                                                                 !isDashboard ? (
                                                                      <Link prefetch={false}
                                                                           href="/dashboard"
                                                                           onClick={() => setIsUserDropdownOpen(false)}
                                                                           className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition"
                                                                      >
                                                                           Student Dashboard
                                                                      </Link>
                                                                 ) : (
                                                                      <Link prefetch={false}
                                                                           href="/"
                                                                           onClick={() => setIsUserDropdownOpen(false)}
                                                                           className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition"
                                                                      >
                                                                           Main Homepage
                                                                      </Link>
                                                                 )
                                                            )}
                                                            <button
                                                                 onClick={async () => {
                                                                      setUser(null);
                                                                      setIsUserDropdownOpen(false);
                                                                      if (authLogout) {
                                                                           await authLogout();
                                                                      } else {
                                                                           await logoutUser();
                                                                      }
                                                                      if (isCompleteProfile) {
                                                                           window.location.href = "/";
                                                                      }
                                                                 }}
                                                                 className="w-full text-left flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10 rounded-lg cursor-pointer transition mt-1"
                                                            >
                                                                 Logout
                                                            </button>
                                                       </div>
                                                  )}
                                             </div>
                                        ) : !isCompleteProfile ? (
                                             <Button
                                                  variant="primary"
                                                  size="none"
                                                  className="inline-flex h-9 md:h-12 px-3 md:px-6 text-xs md:text-sm rounded-[6px] whitespace-nowrap"
                                                  onClick={() => setIsAuthModalOpen(true)}
                                             >
                                                  {loginLabel}
                                             </Button>
                                        ) : null}
                                   </div>
                              </div>
                              
                         </div>

                         {/* MOBILE SEARCH DROPDOWN */}
                         {!isCompleteProfile && isSearchOpen && (
                              <div ref={mobileSearchRef} className="md:hidden border-t border-official/10 backdrop-blur-xl px-4 py-4 relative">
                                   <div className="relative">
                                        <form onSubmit={handleSearchSubmit} className="relative">
                                             <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                                             <input
                                                  type="text"
                                                  value={searchQuery}
                                                  onChange={(e) => setSearchQuery(e.target.value)}
                                                  placeholder={searchPlaceholderLabel}
                                                  autoFocus
                                                  className="w-full h-11 pl-11 pr-4 rounded-md bg-white outline-none text-sm text-neutral border border-transparent focus:border-official transition-all duration-300"
                                             />
                                        </form>
                                   </div>

                                   {/* Dropdown for mobile search results */}
                                   {searchQuery.trim().length >= 1 && (
                                        <>
                                             <style dangerouslySetInnerHTML={{
                                                  __html: `
                                                  .search-dropdown-scroll::-webkit-scrollbar {
                                                       display: none !important;
                                                  }
                                             `}} />
                                             <div
                                                  className="absolute top-full left-4 right-4 bg-zinc-950/95 backdrop-blur-md border border-zinc-800 rounded-md shadow-[0_10px_40px_rgba(0,0,0,0.5)] overflow-y-auto max-h-64 z-999999 search-dropdown-scroll"
                                                  style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                                             >
                                                  {searchResults.length > 0 || suggestedResults.length > 0 ? (
                                                       <div className="flex flex-col">
                                                            {/* Direct Matches */}
                                                            {searchResults.length > 0 && (
                                                                 <div>
                                                                      <div className="px-4 py-1.5 text-[9px] font-bold uppercase tracking-wider text-zinc-400 bg-zinc-900/50 border-b border-zinc-900 text-left">
                                                                           Matching Courses
                                                                      </div>
                                                                      <div className="divide-y divide-zinc-900">
                                                                           {searchResults.map((course) => (
                                                                                <Link prefetch={false}
                                                                                     key={course._id || course.slug}
                                                                                     href={`/courses/${course.slug || course._id}`}
                                                                                     onClick={() => {
                                                                                          setSearchQuery("");
                                                                                          setIsSearchOpen(false);
                                                                                     }}
                                                                                     className="block px-4 py-3 hover:bg-zinc-900 transition-colors text-left group"
                                                                                >
                                                                                     <div className="flex items-center gap-3">
                                                                                          {course.image && (
                                                                                               <img
                                                                                                    src={course.image}
                                                                                                    alt="course-image"
                                                                                                    width={32}
                                                                                                    height={32}
                                                                                                    className="w-8 h-8 object-cover rounded-md bg-zinc-800 shrink-0"
                                                                                               />
                                                                                          )}
                                                                                          <div className="flex-1 min-w-0">
                                                                                               <div className="text-xs font-semibold text-zinc-100 truncate line-clamp-1 group-hover:text-official/80 transition-colors">
                                                                                                    {course.title}
                                                                                               </div>
                                                                                               <div className="text-[10px] text-zinc-400 truncate line-clamp-1 mt-0.5 font-medium">
                                                                                                    {course.category || "Design"} • {course.courselength || "12 Weeks"}
                                                                                               </div>
                                                                                          </div>
                                                                                     </div>
                                                                                </Link>
                                                                           ))}
                                                                      </div>
                                                                 </div>
                                                            )}

                                                            {/* Related Suggestions */}
                                                            {suggestedResults.length > 0 && (
                                                                 <div>
                                                                      <div className="px-4 py-1.5 text-[9px] font-bold uppercase tracking-wider text-zinc-400 bg-zinc-900/50 border-y border-zinc-900 text-left">
                                                                           Related Suggestions
                                                                      </div>
                                                                      <div className="divide-y divide-zinc-900">
                                                                           {suggestedResults.slice(0, 3).map((course) => (
                                                                                <Link prefetch={false}
                                                                                     key={course._id || course.slug}
                                                                                     href={`/courses/${course.slug || course._id}`}
                                                                                     onClick={() => {
                                                                                          setSearchQuery("");
                                                                                          setIsSearchOpen(false);
                                                                                     }}
                                                                                     className="block px-4 py-3 hover:bg-zinc-900 transition-colors text-left group"
                                                                                >
                                                                                     <div className="flex items-center gap-3">
                                                                                          {course.image && (
                                                                                               <img
                                                                                                    src={course.image}
                                                                                                    alt="course-image"
                                                                                                    width={32}
                                                                                                    height={32}
                                                                                                    loading="lazy"
                                                                                                    decoding="async"
                                                                                                    className="w-8 h-8 object-cover rounded-md bg-zinc-800 shrink-0"
                                                                                               />
                                                                                          )}
                                                                                          <div className="flex-1 min-w-0">
                                                                                               <div className="text-xs font-semibold text-zinc-100 truncate line-clamp-1 group-hover:text-official/80 transition-colors">
                                                                                                    {course.title}
                                                                                               </div>
                                                                                               <div className="text-[10px] text-zinc-400 truncate line-clamp-1 mt-0.5 font-medium">
                                                                                                    {course.category || "Design"} • {course.courselength || "12 Weeks"}
                                                                                               </div>
                                                                                          </div>
                                                                                     </div>
                                                                                </Link>
                                                                           ))}
                                                                      </div>
                                                                 </div>
                                                            )}
                                                       </div>
                                                  ) : (
                                                       <div className="px-4 py-6 text-center text-zinc-500 text-xs font-medium">
                                                            No results found
                                                       </div>
                                                  )}
                                             </div>
                                        </>
                                   )}
                              </div>
                         )}

                         {/* MOBILE MENU */}
                         {!isCompleteProfile && isMenuOpen && (
                              <div className="md:hidden border-t border-official/10 bg-neutral/95 px-4 pt-5 pb-12 md:pb-5 flex flex-col gap-4 max-h-[calc(100vh-130px)] overflow-y-auto">
                                   {/* MOBILE BUTTONS */}
                                   <div className="flex flex-col gap-3">
                                        <Button variant="primary" className="w-full justify-center" onClick={() => {
                                             setIsCoursesModalOpen(true);
                                             setIsMenuOpen(false);
                                        }}>
                                             {dropdownLabel}
                                        </Button>

                                        {currentUser ? (
                                             <div className="flex flex-col gap-2 pt-2 border-t border-zinc-800">
                                                  <span className="text-sm text-neutral-400 font-semibold px-2">Logged in as {currentUser?.name}</span>
                                                  <button
                                                       onClick={async () => {
                                                             setUser(null);
                                                             setIsMenuOpen(false);
                                                             if (authLogout) {
                                                                  await authLogout();
                                                             } else {
                                                                  await logoutUser();
                                                             }
                                                        }}
                                                       className="w-full text-center py-2 text-sm text-red-400 hover:bg-zinc-800 rounded-md cursor-pointer transition font-semibold"
                                                  >
                                                       Logout
                                                  </button>
                                             </div>
                                        ) : (
                                             <Button variant="primary" className="w-full justify-center" onClick={() => {
                                                  setIsAuthModalOpen(true);
                                                  setIsMenuOpen(false);
                                             }}>
                                                  Login
                                             </Button>
                                        )}
                                   </div>

                                   {mainLinks.length > 0 && (
                                        <nav aria-label="Main navigation" className="flex flex-col gap-2 border-t border-zinc-800 pt-4">
                                             {mainLinks.map(({ label, href }, index) => {
                                                  const isActive = isLinkActive(href);
                                                  return (
                                                       <Link
                                                            key={`${href}-${index}`}
                                                            href={href}
                                                            prefetch={false}
                                                            onClick={() => setIsMenuOpen(false)}
                                                            className={`rounded-md px-3 py-2 text-sm font-medium text-white transition-colors ${
                                                                 isActive ? "underline decoration-2 underline-offset-4 decoration-official" : "no-underline"
                                                            }`}
                                                       >
                                                            {label}
                                                       </Link>
                                                  );
                                             })}
                                        </nav>
                                   )}

                                   {/* MORE OPTIONS */}
                                   {moreItemsDropdownList && moreItemsDropdownList.length > 0 && (
                                        <div className="flex flex-col gap-4 text-left">
                                             <span className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                                                  {moreTitle}
                                             </span>
                                             {moreItemsDropdownList.map((cat, catIdx) => (
                                                  <div key={catIdx} className="flex flex-col gap-2 pl-2">
                                                       <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wide">
                                                            {cat.title}
                                                       </span>
                                                       {cat.items && cat.items.map((subItem, subIdx) => {
                                                            const isSoon = isComingSoonPath(subItem.link);
                                                            if (isSoon) {
                                                                 return (
                                                                      <span
                                                                           key={subIdx}
                                                                           aria-disabled="true"
                                                                           className="block text-sm text-zinc-500 pl-2 cursor-not-allowed select-none"
                                                                      >
                                                                           {subItem.name}{" "}
                                                                           <ComingSoonBadge dark className="ml-1 align-middle" />
                                                                      </span>
                                                                 );
                                                            }
                                                            return (
                                                                 <NavbarDestinationLink
                                                                      key={subIdx}
                                                                      href={subItem.link}
                                                                      className="text-sm text-zinc-300 hover:text-official/80 transition pl-2"
                                                                      onClick={() => setIsMenuOpen(false)}
                                                                 >
                                                                      {subItem.name}
                                                                 </NavbarDestinationLink>
                                                            );
                                                       })}
                                                  </div>
                                             ))}
                                        </div>
                                   )}
                              </div>
                         )}
                    </nav>
               </div>

               {/* ALL COURSES MODAL */}
               <div
                    onClick={() => setIsCoursesModalOpen(false)}
                    aria-hidden={!isCoursesModalOpen}
                    inert={!isCoursesModalOpen}
                    className={`w-full fixed left-0 right-0 bottom-0 top-0 md:top-12 z-9999 bg-neutral/20 backdrop-blur-lg flex items-center justify-center p-4 md:p-6 transition-all duration-400 ease-in-out ${isCoursesModalOpen ? "translate-y-0 opacity-100 pointer-events-auto" : "-translate-y-full opacity-0 pointer-events-none"
                         }`}
               >
                    {/* Modal Content container */}
                    <div
                         className="bg-[#FCFBF7] w-full h-full max-h-[88vh] md:max-h-[85vh] shadow-2xl relative flex flex-col overflow-hidden rounded-2xl border border-zinc-200/60"
                         onClick={(e) => e.stopPropagation()}
                         onMouseEnter={clearCloseTimeout}
                         onMouseLeave={startCloseTimeout}
                    >
                         {/* Close Button */}
                         <button
                              onClick={() => setIsCoursesModalOpen(false)}
                              className="flex md:hidden absolute top-6 right-6 text-zinc-950 hover:text-official/80 transition cursor-pointer z-110 bg-white shadow-lg p-2.5 rounded-full items-center justify-center border border-zinc-200"
                              aria-label="Close courses modal"
                         >
                              <FiX className="text-xl" />
                         </button>

                         {/* Modal Body */}
                         <div className="w-full h-full overflow-y-auto hide-scrollbar overscroll-contain">
                              <ProgramModalContent setIsModal={setIsCoursesModalOpen} />
                         </div>
                    </div>
               </div>

               <AuthModal
                    isOpen={isAuthModalOpen}
                    onClose={() => setIsAuthModalOpen(false)}
                    onAuthSuccess={handleAuthSuccess}
               />

               <LmsAuthModal
                    isOpen={isLmsAuthModalOpen}
                    onClose={() => setIsLmsAuthModalOpen(false)}
                    onAuthSuccess={() => router.replace("/lms/community")}
               />
          </>
     );
};

export default Navbar;
