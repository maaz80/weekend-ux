"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LogOut, MessageCircle, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Logo from "@/app/assets/weekend-ux-logo.webp";
import { useHomeData } from "@/context/HomeDataContext";
import { useLmsAuth } from "@/context/LmsAuthContext";
import { fetchLmsConversations } from "@/utils/lmsApi";
import OptimizedImage from "@/components/ui/OptimizedImage";

const TABS = [
     { label: "Community", href: "/lms/community" },
     { label: "Classroom", href: "/lms/classroom" },
     { label: "Calendar", href: "/lms/calendar" },
     { label: "Members", href: "/lms/members" },
     { label: "Leaderboards", href: "/lms/leaderboards" },
     { label: "About", href: "/lms/about" },
];

export default function LmsNavbar() {
     const pathname = usePathname();
     const router = useRouter();
     const { navbarData } = useHomeData();
     const {
          lmsUser,
          lmsSearchQuery,
          setLmsSearchQuery,
          lmsUnreadCount,
          openLmsChat,
          lmsLogout,
     } = useLmsAuth();
     const [loggingOut, setLoggingOut] = useState(false);
     const [profileOpen, setProfileOpen] = useState(false);
     const [inboxOpen, setInboxOpen] = useState(false);
     const [conversations, setConversations] = useState([]);
     const [loadingInbox, setLoadingInbox] = useState(false);
     const profileRef = useRef(null);
     const inboxRef = useRef(null);

     useEffect(() => {
          if (!profileOpen && !inboxOpen) return;
          const handleClickOutside = (e) => {
               if (profileRef.current && !profileRef.current.contains(e.target)) {
                    setProfileOpen(false);
               }
               if (inboxRef.current && !inboxRef.current.contains(e.target)) {
                    setInboxOpen(false);
               }
          };
          const handleEscape = (e) => {
               if (e.key === "Escape") {
                    setProfileOpen(false);
                    setInboxOpen(false);
               }
          };
          document.addEventListener("mousedown", handleClickOutside);
          document.addEventListener("keydown", handleEscape);
          return () => {
               document.removeEventListener("mousedown", handleClickOutside);
               document.removeEventListener("keydown", handleEscape);
          };
     }, [profileOpen, inboxOpen]);

     const toggleInbox = async () => {
          const next = !inboxOpen;
          setInboxOpen(next);
          setProfileOpen(false);
          if (next) {
               setLoadingInbox(true);
               try {
                    const data = await fetchLmsConversations();
                    setConversations(data.conversations || []);
               } catch {
                    setConversations([]);
               } finally {
                    setLoadingInbox(false);
               }
          }
     };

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
                                   pathname?.includes("/members")
                                        ? "Search members..."
                                        : pathname?.includes("/classroom")
                                             ? "Search courses..."
                                             : pathname?.includes("/calendar")
                                                  ? "Search events..."
                                                  : pathname?.includes("/leaderboards")
                                                       ? "Search leaderboard..."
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

                    {/* Right Actions: Direct Messages & User Profile Dropdown */}
                    <div className="flex items-center gap-2 shrink-0">
                         <div ref={inboxRef} className="relative">
                              <button
                                   type="button"
                                   onClick={toggleInbox}
                                   aria-label="Direct messages"
                                   aria-expanded={inboxOpen}
                                   className="relative w-10 h-10 rounded-xl border border-zinc-200 bg-[#F7F6F2] hover:border-[#F7C600] hover:bg-white flex items-center justify-center text-[#1C1C1C] transition cursor-pointer"
                              >
                                   <MessageCircle className="w-4 h-4" />
                                   {lmsUnreadCount > 0 && (
                                        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#f36600] text-white text-[10px] font-bold flex items-center justify-center">
                                             {lmsUnreadCount > 99 ? "99+" : lmsUnreadCount}
                                        </span>
                                   )}
                              </button>

                              {inboxOpen && (
                                   <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white border border-zinc-200 shadow-xl overflow-hidden z-50">
                                        <div className="px-4 py-3 border-b border-zinc-100 flex items-center justify-between">
                                             <p className="text-xs font-bold text-[#1C1C1C]">Direct Messages</p>
                                             <Link
                                                  href="/lms/members"
                                                  onClick={() => setInboxOpen(false)}
                                                  className="text-[11px] font-bold text-[#f36600] hover:underline"
                                             >
                                                  All Members
                                             </Link>
                                        </div>

                                        <div className="max-h-72 overflow-y-auto divide-y divide-zinc-100">
                                             {loadingInbox ? (
                                                  <div className="p-4 text-xs text-zinc-500 text-center">
                                                       Loading chats...
                                                  </div>
                                             ) : conversations.length === 0 ? (
                                                  <div className="p-5 text-center">
                                                       <p className="text-xs font-semibold text-[#1C1C1C]">
                                                            No direct chats yet
                                                       </p>
                                                       <p className="text-[11px] text-zinc-500 mt-1">
                                                            Visit the Members tab and click Chat on any peer to start a conversation.
                                                       </p>
                                                  </div>
                                             ) : (
                                                  conversations.map((conv) => (
                                                       <div
                                                            key={conv.member._id}
                                                            onClick={() => {
                                                                 setInboxOpen(false);
                                                                 openLmsChat(conv.member);
                                                            }}
                                                            role="button"
                                                            tabIndex={0}
                                                            onKeyDown={(e) => {
                                                                 if (e.key === "Enter" || e.key === " ") {
                                                                      e.preventDefault();
                                                                      setInboxOpen(false);
                                                                      openLmsChat(conv.member);
                                                                 }
                                                            }}
                                                            className="w-full px-4 py-3 flex items-center gap-3 hover:bg-[#FAF9F5] transition cursor-pointer text-left"
                                                       >
                                                            <div className="relative shrink-0">
                                                                 <div className="w-9 h-9 rounded-full bg-[#F7C600] text-[#1C1C1C] font-bold text-xs flex items-center justify-center">
                                                                      {conv.member.name
                                                                           .trim()
                                                                           .split(/\s+/)
                                                                           .slice(0, 2)
                                                                           .map((p) => p[0]?.toUpperCase())
                                                                           .join("") || "U"}
                                                                 </div>
                                                                 {conv.member.isOnline && (
                                                                      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                                                                 )}
                                                            </div>
                                                            <div className="min-w-0 flex-1">
                                                                 <div className="flex items-center justify-between gap-2">
                                                                      <p className="text-xs font-bold text-[#1C1C1C] truncate">
                                                                           {conv.member.name}
                                                                      </p>
                                                                      {conv.unreadCount > 0 && (
                                                                           <span className="px-1.5 py-0.5 rounded-full bg-[#f36600] text-white text-[10px] font-bold leading-none">
                                                                                {conv.unreadCount}
                                                                           </span>
                                                                      )}
                                                                 </div>
                                                                 <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                                                                      {conv.lastMessage.isMine ? "You: " : ""}
                                                                      {conv.lastMessage.text}
                                                                 </p>
                                                            </div>
                                                       </div>
                                                  ))
                                             )}
                                        </div>
                                   </div>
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
                                   pathname?.includes("/members")
                                        ? "Search members..."
                                        : pathname?.includes("/classroom")
                                             ? "Search courses..."
                                             : pathname?.includes("/calendar")
                                                  ? "Search events..."
                                                  : pathname?.includes("/leaderboards")
                                                       ? "Search leaderboard..."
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
               <nav className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-6 sm:gap-8 border-t border-zinc-100 overflow-x-auto hide-scrollbar">
                    {TABS.map((tab) => {
                         const isActive = pathname === tab.href || pathname?.startsWith(`${tab.href}/`);
                         return (
                              <Link
                                   key={tab.href}
                                   href={tab.href}
                                   className={`py-3 text-sm whitespace-nowrap shrink-0 transition border-b-2 ${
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
