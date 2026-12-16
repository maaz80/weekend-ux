"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
     Bookmark,
     BookOpen,
     Calendar,
     Check,
     MessageCircle,
     Pencil,
     ShieldCheck,
     Users,
     X,
} from "lucide-react";
import { useLmsAuth } from "@/context/LmsAuthContext";
import { fetchLmsMembers, updateLmsUserProfile } from "@/utils/lmsApi";

const getInitials = (name = "U") =>
     String(name || "U")
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase())
          .join("") || "U";

const formatJoinedDate = (dateValue) => {
     if (!dateValue) return "Recently joined";
     return `Joined ${new Date(dateValue).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
     })}`;
};

const formatRelativeTime = (dateValue) => {
     if (!dateValue) return "recently";
     const diffSec = Math.max(0, Math.floor((Date.now() - new Date(dateValue).getTime()) / 1000));
     if (diffSec < 60) return "just now";
     const diffMin = Math.floor(diffSec / 60);
     if (diffMin < 60) return `${diffMin}m ago`;
     const diffHr = Math.floor(diffMin / 60);
     if (diffHr < 24) return `${diffHr}h ago`;
     const diffDay = Math.floor(diffHr / 24);
     if (diffDay < 30) return `${diffDay}d ago`;
     return new Date(dateValue).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

export default function LmsMembersPage() {
     const { lmsSearchQuery, openLmsChat, activeChatMember, refreshLmsUser } = useLmsAuth();
     const [members, setMembers] = useState([]);
     const [previewAvatars, setPreviewAvatars] = useState([]);
     const [stats, setStats] = useState({
          totalMembers: 0,
          adminsCount: 0,
          onlineCount: 1,
          totalCourses: 0,
          unreadTotal: 0,
     });
     const [filter, setFilter] = useState("all"); // "all" | "admins" | "online"
     const [loading, setLoading] = useState(true);
     const [error, setError] = useState("");

     // Inline bio editor for own card
     const [editingBio, setEditingBio] = useState(false);
     const [bioDraft, setBioDraft] = useState("");
     const [savingBio, setSavingBio] = useState(false);

     const loadMembers = useCallback(
          async ({ silent = false } = {}) => {
               if (!silent) {
                    setLoading(true);
                    setError("");
               }
               try {
                    const data = await fetchLmsMembers({
                         filter,
                         search: lmsSearchQuery,
                    });
                    setMembers(data.members || []);
                    setPreviewAvatars(data.previewAvatars || []);
                    if (data.stats) setStats(data.stats);
               } catch (err) {
                    if (!silent) {
                         setError(err.message || "Failed to load members");
                    }
               } finally {
                    if (!silent) setLoading(false);
               }
          },
          [filter, lmsSearchQuery]
     );

     useEffect(() => {
          const timer = setTimeout(() => {
               loadMembers();
          }, 150);
          return () => clearTimeout(timer);
     }, [loadMembers]);

     // Refresh unread badges after closing chat modal
     useEffect(() => {
          if (activeChatMember) return undefined;
          const timer = setTimeout(() => {
               loadMembers({ silent: true });
          }, 150);
          return () => clearTimeout(timer);
     }, [activeChatMember, loadMembers]);

     const handleOpenChat = (member) => {
          setMembers((prev) =>
               prev.map((m) => (String(m._id) === String(member._id) ? { ...m, unreadCount: 0 } : m))
          );
          openLmsChat(member);
     };

     const handleSaveBio = async (e) => {
          e.preventDefault();
          setSavingBio(true);
          try {
               await updateLmsUserProfile({ bio: bioDraft });
               setMembers((prev) =>
                    prev.map((m) => (m.isSelf ? { ...m, bio: bioDraft.trim() } : m))
               );
               setEditingBio(false);
               refreshLmsUser();
          } catch (err) {
               setError(err.message || "Failed to update bio");
          } finally {
               setSavingBio(false);
          }
     };

     const filterPills = [
          { id: "all", label: "Members", count: stats.totalMembers },
          { id: "admins", label: "Admins", count: stats.adminsCount },
          { id: "online", label: "Online", count: stats.onlineCount },
     ];

     return (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
               <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-4 sm:gap-6 items-start">
                    {/* LEFT / MEMBERS DIRECTORY */}
                    <div className="space-y-4 min-w-0">
                         {/* Filter Pills Header */}
                         <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar">
                                   {filterPills.map((pill) => {
                                        const active = filter === pill.id;
                                        return (
                                             <button
                                                  key={pill.id}
                                                  type="button"
                                                  onClick={() => setFilter(pill.id)}
                                                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition cursor-pointer inline-flex items-center gap-1.5 ${
                                                       active
                                                            ? "bg-[#1C1C1C] text-white border-[#1C1C1C]"
                                                            : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
                                                  }`}
                                             >
                                                  <span>{pill.label}</span>
                                                  <span
                                                       className={`text-[11px] font-bold ${
                                                            active ? "text-[#F7C600]" : "text-zinc-500"
                                                       }`}
                                                  >
                                                       {pill.count}
                                                  </span>
                                             </button>
                                        );
                                   })}
                              </div>

                              <Link
                                   href="/lms/community"
                                   className="text-xs font-bold text-[#1C1C1C] hover:text-[#f36600] transition hidden sm:inline-flex items-center gap-1"
                              >
                                   Community Feed →
                              </Link>
                         </div>

                         {error && (
                              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-xl text-xs font-medium">
                                   {error}
                              </div>
                         )}

                         {/* Members List */}
                         {loading ? (
                              <div className="bg-white rounded-2xl border border-zinc-200 divide-y divide-zinc-100">
                                   {[1, 2, 3, 4].map((n) => (
                                        <div key={n} className="p-4 sm:p-5 flex items-start gap-3.5 animate-pulse">
                                             <div className="w-12 h-12 rounded-full bg-zinc-200 shrink-0" />
                                             <div className="flex-1 space-y-2.5">
                                                  <div className="h-4 w-40 bg-zinc-200 rounded" />
                                                  <div className="h-3 w-28 bg-zinc-100 rounded" />
                                                  <div className="h-4 w-3/4 bg-zinc-100 rounded" />
                                             </div>
                                             <div className="h-9 w-20 bg-zinc-100 rounded-xl shrink-0" />
                                        </div>
                                   ))}
                              </div>
                         ) : members.length === 0 ? (
                              <div className="bg-white rounded-2xl border border-dashed border-zinc-300 p-10 text-center">
                                   <p className="text-sm font-bold text-[#1C1C1C]">No members match your filter</p>
                                   <p className="text-xs text-zinc-500 mt-1">
                                        Try clearing the search bar or switching back to all members.
                                   </p>
                              </div>
                         ) : (
                              <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs divide-y divide-zinc-100 overflow-hidden">
                                   {members.map((member) => {
                                        const isAdmin = member.role === "admin";
                                        const hasUnread = Number(member.unreadCount || 0) > 0;

                                        return (
                                             <div
                                                  key={member._id}
                                                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition ${
                                                       member.isSelf ? "bg-[#FFFDF5]/70" : "hover:bg-[#FAF9F5]/60"
                                                  }`}
                                             >
                                                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                                                       {/* Avatar */}
                                                       <div className="shrink-0">
                                                            <div
                                                                 className={`w-12 h-12 rounded-full font-bold text-sm flex items-center justify-center ${
                                                                      isAdmin
                                                                           ? "bg-[#1C1C1C] text-[#F7C600]"
                                                                           : "bg-[#F7C600] text-[#1C1C1C]"
                                                                 }`}
                                                            >
                                                                 {getInitials(member.name)}
                                                            </div>
                                                       </div>

                                                       {/* Member Details */}
                                                       <div className="min-w-0 flex-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                 <h2 className="text-sm sm:text-base font-bold text-[#1C1C1C] truncate">
                                                                      {member.name}
                                                                 </h2>
                                                                 {isAdmin && (
                                                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1C1C1C] text-[#F7C600]">
                                                                           <ShieldCheck className="w-3 h-3" />
                                                                           Admin
                                                                      </span>
                                                                 )}
                                                                 {member.isSelf && (
                                                                      <span
                                                                           style={{ backgroundColor: "rgba(247, 198, 0, 0.28)" }}
                                                                           className="text-[10px] font-bold px-2 py-0.5 rounded-full text-[#1C1C1C]"
                                                                      >
                                                                           You
                                                                      </span>
                                                                 )}
                                                            </div>

                                                            <p className="text-xs text-zinc-500 truncate mt-0.5">
                                                                 {member.handle}
                                                            </p>

                                                            {/* Bio / Own Bio Editor */}
                                                            {member.isSelf && editingBio ? (
                                                                 <form onSubmit={handleSaveBio} className="mt-2.5 space-y-2">
                                                                      <textarea
                                                                           rows={2}
                                                                           maxLength={240}
                                                                           value={bioDraft}
                                                                           onChange={(e) => setBioDraft(e.target.value)}
                                                                           placeholder="Introduce yourself to fellow Weekend UX learners..."
                                                                           className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs text-[#1C1C1C] focus:outline-none focus:border-[#F7C600]"
                                                                      />
                                                                      <div className="flex items-center gap-2">
                                                                           <button
                                                                                type="submit"
                                                                                disabled={savingBio}
                                                                                className="px-3 py-1.5 rounded-lg bg-[#F7C600] hover:bg-[#e5b800] text-[#1C1C1C] text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                                                                           >
                                                                                <Check className="w-3.5 h-3.5" />
                                                                                <span>{savingBio ? "Saving" : "Save"}</span>
                                                                           </button>
                                                                           <button
                                                                                type="button"
                                                                                onClick={() => setEditingBio(false)}
                                                                                className="px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 inline-flex items-center gap-1 cursor-pointer"
                                                                           >
                                                                                <X className="w-3.5 h-3.5" />
                                                                                <span>Cancel</span>
                                                                           </button>
                                                                      </div>
                                                                 </form>
                                                            ) : (
                                                                 <div className="mt-2 flex items-start gap-2">
                                                                      <p className="text-sm text-zinc-700 leading-relaxed">
                                                                           {member.bio || (member.isSelf
                                                                                ? "Add a short bio so fellow designers can connect with you."
                                                                                : "Weekend UX design learner & community member.")}
                                                                      </p>
                                                                      {member.isSelf && (
                                                                           <button
                                                                                type="button"
                                                                                onClick={() => {
                                                                                     setBioDraft(member.bio || "");
                                                                                     setEditingBio(true);
                                                                                }}
                                                                                title="Edit your bio"
                                                                                className="p-1 rounded-lg text-zinc-400 hover:text-[#1C1C1C] hover:bg-zinc-100 transition cursor-pointer shrink-0"
                                                                           >
                                                                                <Pencil className="w-3.5 h-3.5" />
                                                                           </button>
                                                                      )}
                                                                 </div>
                                                            )}

                                                            {/* Status & Joined Date */}
                                                            <div
                                                                 style={{ columnGap: "1.25rem", rowGap: "0.375rem" }}
                                                                 className="mt-3 flex flex-wrap items-center text-xs text-zinc-500"
                                                            >
                                                                 <span style={{ gap: "0.4rem" }} className="inline-flex items-center font-medium">
                                                                      <span
                                                                           className={`w-2.5 h-2.5 rounded-full ${
                                                                                member.isOnline ? "bg-emerald-500" : "bg-zinc-300"
                                                                           }`}
                                                                      />
                                                                      <span className={member.isOnline ? "text-[#1C1C1C]" : "text-zinc-500"}>
                                                                           {member.isOnline
                                                                                ? "Online now"
                                                                                : `Active ${formatRelativeTime(member.lastActiveAt)}`}
                                                                      </span>
                                                                 </span>

                                                                 <span style={{ gap: "0.4rem" }} className="inline-flex items-center">
                                                                      <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                                                                      <span>{formatJoinedDate(member.joinedAt)}</span>
                                                                 </span>
                                                            </div>
                                                       </div>
                                                  </div>

                                                  {/* Right Action: CHAT button */}
                                                  {!member.isSelf && (
                                                       <div className="sm:self-center shrink-0">
                                                            <button
                                                                 type="button"
                                                                 onClick={() => handleOpenChat(member)}
                                                                 className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                                                                      hasUnread
                                                                           ? "border-[#F7C600] bg-[#FFF8DB] text-[#1C1C1C] hover:bg-[#F7C600]"
                                                                           : "border-zinc-200 bg-white text-zinc-700 hover:border-[#F7C600] hover:bg-[#FFFDF2] hover:text-[#1C1C1C]"
                                                                 }`}
                                                            >
                                                                 <span>Chat</span>
                                                                 <MessageCircle className="w-4 h-4" />
                                                                 {hasUnread && (
                                                                      <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-[#f36600] text-white text-[10px] leading-none font-bold">
                                                                           {member.unreadCount}
                                                                      </span>
                                                                 )}
                                                            </button>
                                                       </div>
                                                  )}
                                             </div>
                                        );
                                   })}
                              </div>
                         )}
                    </div>

                    {/* RIGHT COMMUNITY HUB SIDEBAR (Matching Community & Theme) */}
                    <aside className="space-y-4 lg:sticky lg:top-32">
                         <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs">
                              <div
                                   className="bg-[#1C1C1C] p-4 sm:p-5 flex flex-col gap-2.5 relative overflow-hidden"
                                   style={{ background: "linear-gradient(135deg, #1C1C1C 0%, #2A2B30 55%, #1C1C1C 100%)" }}
                              >
                                   <div
                                        className="absolute -right-6 -top-6 w-24 h-24 rounded-full pointer-events-none"
                                        style={{ backgroundColor: "rgba(247, 198, 0, 0.2)" }}
                                   />
                                   <span className="inline-flex w-fit items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F7C600] text-[#1C1C1C] relative z-10">
                                        Weekend UX LMS
                                   </span>
                                   <p className="font-Oswald text-lg font-bold text-white leading-tight relative z-10">
                                        Making UI/UX Learning Simple
                                   </p>
                              </div>

                              <div className="p-4 sm:p-5 space-y-4">
                                   <div>
                                        <h3 className="text-base font-bold text-[#1C1C1C]">Weekend UX Hub</h3>
                                        <p className="text-xs text-zinc-500 mt-1">
                                             Connect directly with peers, message mentors, and grow together in the Weekend UX cohort.
                                        </p>
                                   </div>

                                   <div className="grid grid-cols-3 gap-2 py-3 border-y border-zinc-100 text-center">
                                        <div>
                                             <p className="text-base font-bold text-[#1C1C1C]">{stats.totalMembers}</p>
                                             <p className="text-[11px] text-zinc-500 flex items-center justify-center gap-1">
                                                  <Users className="w-3 h-3" /> Members
                                             </p>
                                        </div>
                                        <div>
                                             <p className="text-base font-bold text-emerald-600">{stats.onlineCount}</p>
                                             <p className="text-[11px] text-zinc-500">Online</p>
                                        </div>
                                        <div>
                                             <p className="text-base font-bold text-[#f36600]">{stats.totalCourses}</p>
                                             <p className="text-[11px] text-zinc-500 flex items-center justify-center gap-1">
                                                  <BookOpen className="w-3 h-3" /> Courses
                                             </p>
                                        </div>
                                   </div>

                                   {previewAvatars.length > 0 && (
                                        <div className="flex items-center justify-between gap-2">
                                             <div className="flex items-center -space-x-2">
                                                  {previewAvatars.map((m) => (
                                                       <div
                                                            key={m._id}
                                                            title={m.name}
                                                            className="w-8 h-8 rounded-full bg-[#F7C600] text-[#1C1C1C] border-2 border-white text-[10px] font-bold flex items-center justify-center"
                                                       >
                                                            {getInitials(m.name)}
                                                       </div>
                                                  ))}
                                             </div>
                                             <span className="text-[11px] text-zinc-500 font-medium">
                                                  {stats.adminsCount} {stats.adminsCount === 1 ? "Admin" : "Admins"} active
                                             </span>
                                        </div>
                                   )}

                                   <Link
                                        href="/lms/classroom"
                                        className="w-full h-10 rounded-xl bg-[#F7C600] hover:bg-[#e5b800] text-[#1C1C1C] text-xs font-bold flex items-center justify-center gap-2 transition"
                                   >
                                        <Bookmark className="w-4 h-4" />
                                        Open Classroom Courses
                                   </Link>
                              </div>
                         </div>
                    </aside>
               </div>
          </div>
     );
}
