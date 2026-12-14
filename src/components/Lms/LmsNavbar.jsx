"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LogOut, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Logo from "@/app/assets/weekend-ux-logo.webp";
import { useHomeData } from "@/context/HomeDataContext";
import { useLmsAuth } from "@/context/LmsAuthContext";
import OptimizedImage from "@/components/ui/OptimizedImage";

const TABS = [
     { label: "Community", href: "/lms/community" },
     { label: "Classroom", href: "/lms/classroom" },
];

export default function LmsNavbar() {
     const pathname = usePathname();
     const router = useRouter();
     const { navbarData } = useHomeData();
     const { lmsUser, lmsSearchQuery, setLmsSearchQuery, lmsLogout } = useLmsAuth();
     const [loggingOut, setLoggingOut] = useState(false);
     const [profileOpen, setProfileOpen] = useState(false);
     const profileRef = useRef(null);

     useEffect(() => {
          if (!profileOpen) return;
          const handleClickOutside = (e) => {
               if (profileRef.current && !profileRef.current.contains(e.target)) {
                    setProfileOpen(false);
               }
          };
          const handleEscape = (e) => {
               if (e.key === "Escape") setProfileOpen(false);
          };
          document.addEventListener("mousedown", handleClickOutside);
          document.addEventListener("keydown", handleEscape);
          return () => {
               document.removeEventListener("mousedown", handleClickOutside);
               document.removeEventListener("keydown", handleEscape);
          };
     }, [profileOpen]);

     const hasLogoImage = Boolean(navbarData?.logo?.image?.trim());
     const initials = lmsUser?.name
          ? lmsUser.name
                 .trim()
                 .split(/\s+/)
                 .slice(0, 2)
                 .map((p) => p[0]?.toUpperCase())
                 .join("")
          : "U";

     const handleLogout = async () => {
          setLoggingOut(true);
          try {
               await lmsLogout();
               router.replace("/");
          } finally {
               setLoggingOut(false);
          }
     };

     return (
          <header className="sticky top-0 z-50 bg-white border-b border-zinc-200 font-Barlow">
               {/* Top Bar */}
               <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-5">
                    {/* Brand */}
                    <Link href="/lms/community" className="flex items-center shrink-0">
                         {hasLogoImage ? (
                              <OptimizedImage
                                   src={navbarData.logo.image.trim()}
                                   alt="Weekend UX Logo"
                                   className="w-auto h-8 sm:h-9 object-contain"
                                   objectFit="contain"
                                   sizes="120px"
                                   width={48}
                                   height={36}
                              />
                         ) : (
                              <Image src={Logo} alt="Weekend UX" width={40} height={34} className="w-auto h-8" />
                         )}
                    </Link>

                    {/* Search */}
                    <div className="hidden md:flex flex-1 max-w-md relative">
                         <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                         <input
                              type="text"
                              value={lmsSearchQuery}
                              onChange={(e) => setLmsSearchQuery(e.target.value)}
                              placeholder={
                                   pathname?.includes("/classroom")
                                        ? "Search courses..."
                                        : "Search discussions..."
                              }
                              className="w-full h-10 pl-10 pr-8 rounded-xl bg-[#F7F6F2] border border-zinc-200 text-sm text-[#1C1C1C] placeholder:text-zinc-400 focus:outline-none focus:border-[#F7C600] focus:bg-white transition"
                         />
                         {lmsSearchQuery && (
                              <button
                                   type="button"
                                   onClick={() => setLmsSearchQuery("")}
                                   aria-label="Clear search"
                                   className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                              >
                                   <X className="w-4 h-4" />
                              </button>
                         )}
                    </div>

                    {/* User Profile Dropdown */}
                    <div ref={profileRef} className="relative shrink-0">
                         <div
                              tabIndex={0}
                              aria-expanded={profileOpen}
                              aria-haspopup="menu"
                              onClick={() => setProfileOpen((prev) => !prev)}
                              onKeyDown={(e) => {
                                   if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        setProfileOpen((prev) => !prev);
                                   }
                              }}
                              className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-[#F7F6F2] transition cursor-pointer select-none outline-none"
                         >
                              <div className="w-8 h-8 rounded-full bg-[#F7C600] text-[#1C1C1C] font-bold text-xs flex items-center justify-center shrink-0">
                                   {initials}
                              </div>
                              <div className="hidden sm:block leading-tight text-left">
                                   <p className="text-xs font-bold text-[#1C1C1C] max-w-[140px] truncate">
                                        {lmsUser?.name || "Student"}
                                   </p>
                                   <p className="text-[11px] text-zinc-500 truncate max-w-[140px]">
                                        LMS Member
                                   </p>
                              </div>
                              <ChevronDown
                                   className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${
                                        profileOpen ? "rotate-180" : ""
                                   }`}
                              />
                         </div>

                         {profileOpen && (
                              <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-zinc-200 shadow-xl p-2 z-50">
                                   <div className="px-3 py-2 border-b border-zinc-100 mb-1">
                                        <p className="text-xs font-bold text-[#1C1C1C] truncate">
                                             {lmsUser?.name || "Student"}
                                        </p>
                                        <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                                             {lmsUser?.email || "LMS Member"}
                                        </p>
                                   </div>

                                   <button
                                        type="button"
                                        onClick={handleLogout}
                                        disabled={loggingOut}
                                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50 transition cursor-pointer disabled:opacity-60"
                                   >
                                        <LogOut className="w-3.5 h-3.5" />
                                        <span>{loggingOut ? "Exiting..." : "Logout"}</span>
                                   </button>
                              </div>
                         )}
                    </div>
               </div>

               {/* Mobile Search */}
               <div className="md:hidden px-4 pb-4">
                    <div className="relative">
                         <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                         <input
                              type="text"
                              value={lmsSearchQuery}
                              onChange={(e) => setLmsSearchQuery(e.target.value)}
                              placeholder={
                                   pathname?.includes("/classroom")
                                        ? "Search courses..."
                                        : "Search discussions..."
                              }
                              style={{ fontSize: "14px" }}
                              className="w-full h-10 pl-9 pr-8 rounded-xl bg-[#F7F6F2] border border-zinc-200 text-sm text-[#1C1C1C] placeholder:text-zinc-400 focus:outline-none focus:border-[#F7C600] focus:bg-white"
                         />
                         {lmsSearchQuery && (
                              <button
                                   type="button"
                                   onClick={() => setLmsSearchQuery("")}
                                   className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400"
                              >
                                   <X className="w-3.5 h-3.5" />
                              </button>
                         )}
                    </div>
               </div>

               {/* Navigation Tabs */}
               <nav className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-6 sm:gap-8 border-t border-zinc-100">
                    {TABS.map((tab) => {
                         const isActive = pathname === tab.href || pathname?.startsWith(`${tab.href}/`);
                         return (
                              <Link
                                   key={tab.href}
                                   href={tab.href}
                                   className={`py-3 text-sm transition border-b-2 ${
                                        isActive
                                             ? "border-[#1C1C1C] text-[#1C1C1C] font-bold"
                                             : "border-transparent text-zinc-500 hover:text-[#1C1C1C] font-medium"
                                   }`}
                              >
                                   {tab.label}
                              </Link>
                         );
                    })}
               </nav>
          </header>
     );
}
