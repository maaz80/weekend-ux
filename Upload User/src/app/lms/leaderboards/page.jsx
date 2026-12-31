"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
     Award,
     Clock,
     Flame,
     HelpCircle,
     Lock,
     Sparkles,
     TrendingUp,
     Trophy,
     X,
} from "lucide-react";
import { useLmsAuth } from "@/context/LmsAuthContext";
import { fetchLmsLeaderboards } from "@/utils/lmsApi";

const getInitials = (name = "U") =>
     String(name || "U")
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase())
          .join("") || "U";

const formatLastUpdated = (isoString) => {
     if (!isoString) return "";
     const d = new Date(isoString);
     const month = d.toLocaleDateString("en-US", { month: "short" });
     const day = d.getDate();
     const suffix =
          day % 10 === 1 && day !== 11
               ? "st"
               : day % 10 === 2 && day !== 12
                    ? "nd"
                    : day % 10 === 3 && day !== 13
                         ? "rd"
                         : "th";
     const year = d.getFullYear();
     const time = d
          .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
          .replace(" ", "")
          .toLowerCase();
     return `Last updated ${month} ${day}${suffix}, ${year} at ${time}`;
};

function MedalIcon({ rank }) {
     if (rank > 3) {
          return (
               <span className="w-7 text-center text-xs font-bold text-zinc-400 tabular-nums shrink-0">
                    {rank}
               </span>
          );
     }

     const palette =
          rank === 1
               ? {
                      fill: "#FACC15",
                      stroke: "#CA8A04",
                      ribbon: "#EF4444",
                      text: "#713F12",
                 }
               : rank === 2
                    ? {
                           fill: "#E5E7EB",
                           stroke: "#9CA3AF",
                           ribbon: "#3B82F6",
                           text: "#1F2937",
                      }
                    : {
                           fill: "#FDBA74",
                           stroke: "#C2410C",
                           ribbon: "#10B981",
                           text: "#7C2D12",
                      };

     return (
          <div
               className="w-7 h-7 flex items-center justify-center shrink-0"
               title={`Rank #${rank}`}
          >
               <svg width="24" height="26" viewBox="0 0 24 26" fill="none" aria-hidden="true">
                    <path d="M7 15L5 24L9.5 21.5L12 24V15H7Z" fill={palette.ribbon} opacity="0.88" />
                    <path d="M17 15L19 24L14.5 21.5L12 24V15H17Z" fill={palette.ribbon} />
                    <circle
                         cx="12"
                         cy="10"
                         r="8.5"
                         fill={palette.fill}
                         stroke={palette.stroke}
                         strokeWidth="1.5"
                    />
                    <text
                         x="12"
                         y="13.5"
                         textAnchor="middle"
                         fontSize="10"
                         fontWeight="800"
                         fill={palette.text}
                    >
                         {rank}
                    </text>
               </svg>
          </div>
     );
}

function MemberAvatar({ name, avatar, size = "sm", isAdmin = false }) {
     const px = size === "lg" ? 112 : 36;
     const textCls = size === "lg" ? "text-2xl" : "text-xs";
     const dimStyle = {
          width: `${px}px`,
          height: `${px}px`,
          minWidth: `${px}px`,
          minHeight: `${px}px`,
          borderRadius: "9999px",
     };
     if (avatar) {
          return (
               <Image
                    src={avatar}
                    alt={name || "Member"}
                    width={px}
                    height={px}
                    unoptimized
                    style={dimStyle}
                    className="object-cover shrink-0 bg-zinc-100"
               />
          );
     }
     return (
          <div
               style={dimStyle}
               className={`${textCls} font-bold flex items-center justify-center shrink-0 ${
                    isAdmin
                         ? "bg-[#1C1C1C] text-[#F7C600]"
                         : "bg-[#F7C600] text-[#1C1C1C]"
               }`}
          >
               {getInitials(name)}
          </div>
     );
}

function LeaderboardColumnCard({
     title,
     subtitle,
     icon: Icon,
     accentBg,
     accentColor,
     entries = [],
     showPlusPrefix = false,
     selfRank = null,
     selfPoints = 0,
}) {
     return (
          <div className="bg-white rounded-2xl border border-zinc-200/90 shadow-xs overflow-hidden flex flex-col">
               {/* Card Header */}
               <div className="px-5 py-4 border-b border-zinc-100 bg-[#FAF9F5]/80 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                         <div
                              style={{ backgroundColor: accentBg, color: accentColor }}
                              className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                         >
                              <Icon className="w-4 h-4" />
                         </div>
                         <div className="min-w-0">
                              <p className="text-sm font-bold text-[#1C1C1C] leading-tight truncate">
                                   {title}
                              </p>
                              <p className="text-[11px] text-zinc-500 leading-tight mt-0.5">
                                   {subtitle}
                              </p>
                         </div>
                    </div>
                    {entries.length > 0 && (
                         <span className="text-[11px] font-bold text-zinc-400 shrink-0">
                              Top {entries.length}
                         </span>
                    )}
               </div>

               {/* Ranked List */}
               <div className="p-3 flex-1">
                    {entries.length === 0 ? (
                         <div className="py-10 px-4 text-center">
                              <div className="w-10 h-10 rounded-full bg-zinc-100 text-zinc-400 flex items-center justify-center mx-auto mb-2.5">
                                   <Sparkles className="w-4 h-4" />
                              </div>
                              <p className="text-sm font-semibold text-[#1C1C1C]">No activity yet</p>
                              <p className="text-xs text-zinc-400 mt-1 max-w-[220px] mx-auto leading-relaxed">
                                   Complete a lesson or share in Community to claim the #1 spot.
                              </p>
                         </div>
                    ) : (
                         <div className="space-y-1">
                              {entries.map((entry) => (
                                   <div
                                        key={`${title}-${entry._id}`}
                                        className={`px-2.5 py-2 rounded-xl flex items-center justify-between gap-2.5 transition ${
                                             entry.isSelf
                                                  ? "bg-[#FFF8DB] border border-[#F7C600]/60"
                                                  : "hover:bg-zinc-50"
                                        }`}
                                   >
                                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                             <MedalIcon rank={entry.rank} />
                                             <MemberAvatar
                                                  name={entry.name}
                                                  avatar={entry.avatar}
                                                  size="sm"
                                                  isAdmin={entry.role === "admin"}
                                             />
                                             <div className="min-w-0 flex-1">
                                                  <div className="flex items-center gap-1.5 min-w-0">
                                                       <span
                                                            className={`text-sm truncate ${
                                                                 entry.isSelf
                                                                      ? "font-bold text-[#1C1C1C]"
                                                                      : "font-semibold text-[#1C1C1C]"
                                                            }`}
                                                       >
                                                            {entry.name}
                                                       </span>
                                                       {entry.isSelf && (
                                                            <span className="px-1.5 py-0.5 rounded-full bg-[#1C1C1C] text-[#F7C600] text-[9px] font-bold shrink-0">
                                                                 You
                                                            </span>
                                                       )}
                                                  </div>
                                                  <p className="text-[11px] text-zinc-400 leading-tight">
                                                       Level {entry.level || 1}
                                                  </p>
                                             </div>
                                        </div>

                                        <span className="px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#3B5BDB] text-xs font-bold tabular-nums shrink-0">
                                             {showPlusPrefix ? `+${entry.points}` : entry.points}
                                        </span>
                                   </div>
                              ))}
                         </div>
                    )}
               </div>

               {/* Self Rank Footer (when outside top list or unranked) */}
               {selfRank ? (
                    !entries.some((e) => e.isSelf) && (
                         <div className="px-4 py-3 border-t border-zinc-100 bg-[#FAF9F5]/70 flex items-center justify-between text-xs">
                              <span className="font-semibold text-zinc-600">
                                   Your position: <strong className="text-[#1C1C1C]">#{selfRank}</strong>
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#3B5BDB] font-bold tabular-nums">
                                   {showPlusPrefix ? `+${selfPoints}` : selfPoints} pts
                              </span>
                         </div>
                    )
               ) : (
                    entries.length > 0 && (
                         <div className="px-4 py-2.5 border-t border-zinc-100 bg-zinc-50/60 flex items-center justify-between text-[11px] text-zinc-500">
                              <span>Your score</span>
                              <span className="font-bold text-zinc-700 tabular-nums">
                                   {showPlusPrefix ? `+${selfPoints}` : selfPoints} pts
                              </span>
                         </div>
                    )
               )}
          </div>
     );
}

export default function LmsLeaderboardsPage() {
     const { lmsSearchQuery } = useLmsAuth();
     const [data, setData] = useState(null);
     const [loading, setLoading] = useState(true);
     const [error, setError] = useState("");
     const [rulesModalOpen, setRulesModalOpen] = useState(false);

     const loadLeaderboards = useCallback(async () => {
          setError("");
          try {
               const res = await fetchLmsLeaderboards({ search: lmsSearchQuery });
               setData(res);
          } catch (err) {
               setError(err.message || "Failed to load leaderboards");
          } finally {
               setLoading(false);
          }
     }, [lmsSearchQuery]);

     useEffect(() => {
          const timer = setTimeout(() => {
               loadLeaderboards();
          }, 150);
          return () => clearTimeout(timer);
     }, [loadLeaderboards]);

     const currentUser = data?.currentUser;
     const levels = data?.levels || [];
     const leftLevels = levels.filter((l) => l.level <= 5);
     const rightLevels = levels.filter((l) => l.level >= 6);
     const boards = data?.leaderboards || { sevenDay: [], thirtyDay: [], allTime: [] };

     // Compute progress bar percentage inside current level tier
     const currentLvlObj = levels.find((l) => l.level === currentUser?.level);
     const currentMin = currentLvlObj?.minPoints ?? 0;
     const nextMin = currentUser?.nextLevelMinPoints;
     const tierPercent =
          nextMin && nextMin > currentMin
               ? Math.min(
                      100,
                      Math.max(
                           0,
                           Math.round((((currentUser?.points || 0) - currentMin) / (nextMin - currentMin)) * 100)
                      )
                 )
               : 100;

     return (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-5">
               {/* Explicit responsive layout CSS so columns never break regardless of dev CSS cache */}
               <style>{`
                    .lms-lb-hero-grid {
                         display: grid;
                         grid-template-columns: minmax(0, 1fr);
                         gap: 24px;
                    }
                    .lms-lb-levels-grid {
                         display: grid;
                         grid-template-columns: minmax(0, 1fr);
                         gap: 12px;
                    }
                    .lms-lb-boards-grid {
                         display: grid;
                         grid-template-columns: minmax(0, 1fr);
                         gap: 18px;
                         align-items: start;
                    }
                    @media (min-width: 640px) {
                         .lms-lb-levels-grid {
                              grid-template-columns: repeat(2, minmax(0, 1fr));
                              gap: 12px 24px;
                         }
                    }
                    @media (min-width: 960px) {
                         .lms-lb-hero-grid {
                              grid-template-columns: 310px minmax(0, 1fr);
                              gap: 32px;
                              align-items: center;
                         }
                         .lms-lb-boards-grid {
                              grid-template-columns: repeat(3, minmax(0, 1fr));
                              gap: 20px;
                         }
                    }
               `}</style>

               {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-xl text-xs font-medium">
                         {error}
                    </div>
               )}

               {loading ? (
                    <div className="space-y-5 animate-pulse">
                         <div className="bg-white rounded-2xl border border-zinc-200 p-6 sm:p-8 lms-lb-hero-grid">
                              <div className="flex flex-col items-center gap-3">
                                   <div className="w-28 h-28 rounded-full bg-zinc-200" />
                                   <div className="h-5 w-40 bg-zinc-200 rounded" />
                                   <div className="h-4 w-24 bg-zinc-100 rounded" />
                                   <div className="h-2.5 w-48 bg-zinc-100 rounded-full" />
                              </div>
                              <div className="lms-lb-levels-grid">
                                   {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                                        <div key={n} className="h-12 bg-zinc-100 rounded-xl" />
                                   ))}
                              </div>
                         </div>
                         <div className="lms-lb-boards-grid">
                              {[1, 2, 3].map((n) => (
                                   <div key={n} className="h-64 bg-white rounded-2xl border border-zinc-200" />
                              ))}
                         </div>
                    </div>
               ) : (
                    <>
                         {/* TOP HERO PROFILE & LEVEL LADDER CARD */}
                         <div className="bg-white rounded-2xl border border-zinc-200/90 shadow-xs overflow-hidden">
                              <div className="h-1.5 w-full bg-gradient-to-r from-[#1C1C1C] via-[#F7C600] to-[#f36600]" />

                              <div className="p-5 sm:p-7 lms-lb-hero-grid">
                                   {/* Left Profile & Progress Panel */}
                                   <div className="flex flex-col items-center text-center lg:border-r lg:border-zinc-100 lg:pr-7">
                                        <div className="relative inline-flex items-center justify-center">
                                             <div
                                                  style={{
                                                       width: "126px",
                                                       height: "126px",
                                                       borderRadius: "9999px",
                                                  }}
                                                  className="flex items-center justify-center border-2 border-[#F7C600] bg-white shadow-xs"
                                             >
                                                  <MemberAvatar
                                                       name={currentUser?.name}
                                                       avatar={currentUser?.avatar}
                                                       size="lg"
                                                       isAdmin={currentUser?.role === "admin"}
                                                  />
                                             </div>
                                             <span
                                                  title={`Level ${currentUser?.level || 1}`}
                                                  style={{
                                                       width: "36px",
                                                       height: "36px",
                                                       borderRadius: "9999px",
                                                  }}
                                                  className="absolute bottom-0 right-0 bg-[#1C1C1C] text-[#F7C600] font-extrabold text-sm border-2 border-white shadow-sm flex items-center justify-center"
                                             >
                                                  {currentUser?.level || 1}
                                             </span>
                                        </div>

                                        <p className="text-xl font-bold text-[#1C1C1C] mt-3.5 tracking-tight">
                                             {currentUser?.name || "Student"}
                                        </p>

                                        <div className="mt-1.5 flex items-center gap-2">
                                             <span className="px-2.5 py-0.5 rounded-full bg-[#FFF8DB] border border-[#F7C600]/60 text-[#1C1C1C] text-xs font-bold">
                                                  Level {currentUser?.level || 1}
                                             </span>
                                             <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700 text-xs font-bold tabular-nums">
                                                  {currentUser?.points || 0} pts
                                             </span>
                                        </div>

                                        {/* Level Progress Bar */}
                                        <div className="w-full max-w-[240px] mt-4 space-y-1.5">
                                             <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                                                  <div
                                                       style={{ width: `${tierPercent}%` }}
                                                       className="h-full rounded-full bg-[#F7C600] transition-all duration-300"
                                                  />
                                             </div>

                                             <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-600">
                                                  {currentUser?.nextLevel ? (
                                                       <span>
                                                            <strong className="text-[#1C1C1C] font-bold">
                                                                 {currentUser.pointsToNextLevel}
                                                            </strong>{" "}
                                                            {currentUser.pointsToNextLevel === 1 ? "pt" : "pts"} to Level{" "}
                                                            {currentUser.nextLevel}
                                                       </span>
                                                  ) : (
                                                       <span className="font-bold text-emerald-700">
                                                            Max Level Reached!
                                                       </span>
                                                  )}
                                                  <button
                                                       type="button"
                                                       onClick={() => setRulesModalOpen(true)}
                                                       aria-label="How points and levels work"
                                                       title="How points and levels work"
                                                       className="normal-case text-zinc-400 hover:text-[#1C1C1C] transition cursor-pointer"
                                                  >
                                                       <HelpCircle className="w-3.5 h-3.5" />
                                                  </button>
                                             </div>
                                        </div>

                                        {/* Personal Standing Summary */}
                                        <div className="w-full mt-4 pt-4 border-t border-zinc-100 grid grid-cols-3 gap-2">
                                             <div className="rounded-xl bg-[#FAF9F5] py-2 px-1.5">
                                                  <p className="text-[10px] font-semibold text-zinc-400 uppercase">
                                                       7-Day
                                                  </p>
                                                  <p className="text-xs font-bold text-[#1C1C1C] mt-0.5 tabular-nums">
                                                       {currentUser?.rank7d ? `#${currentUser.rank7d}` : "—"}
                                                  </p>
                                             </div>
                                             <div className="rounded-xl bg-[#FAF9F5] py-2 px-1.5">
                                                  <p className="text-[10px] font-semibold text-zinc-400 uppercase">
                                                       30-Day
                                                  </p>
                                                  <p className="text-xs font-bold text-[#1C1C1C] mt-0.5 tabular-nums">
                                                       {currentUser?.rank30d ? `#${currentUser.rank30d}` : "—"}
                                                  </p>
                                             </div>
                                             <div className="rounded-xl bg-[#FAF9F5] py-2 px-1.5">
                                                  <p className="text-[10px] font-semibold text-zinc-400 uppercase">
                                                       All-Time
                                                  </p>
                                                  <p className="text-xs font-bold text-[#1C1C1C] mt-0.5 tabular-nums">
                                                       {currentUser?.rankAllTime ? `#${currentUser.rankAllTime}` : "—"}
                                                  </p>
                                             </div>
                                        </div>
                                   </div>

                                   {/* Right Levels 1-9 Ladder */}
                                   <div className="min-w-0">
                                        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                                             <div>
                                                  <p className="text-base font-bold text-[#1C1C1C]">
                                                       Community Levels
                                                  </p>
                                                  <p className="text-xs text-zinc-500">
                                                       Level up by completing lessons, posting insights, and helping peers.
                                                  </p>
                                             </div>
                                             <button
                                                  type="button"
                                                  onClick={() => setRulesModalOpen(true)}
                                                  className="normal-case inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 bg-[#FAF9F5] hover:border-[#F7C600] text-xs font-semibold text-[#1C1C1C] transition cursor-pointer"
                                             >
                                                  <HelpCircle className="w-3.5 h-3.5 text-[#f36600]" />
                                                  <span>How points work</span>
                                             </button>
                                        </div>

                                        <div className="lms-lb-levels-grid">
                                             {[leftLevels, rightLevels].map((col, colIdx) => (
                                                  <div key={colIdx} className="space-y-2.5">
                                                       {col.map((lvl) => {
                                                            const isCurrent = lvl.level === currentUser?.level;
                                                            return (
                                                                 <div
                                                                      key={lvl.level}
                                                                      className={`flex items-start gap-3 px-3 py-2.5 rounded-xl border transition ${
                                                                           isCurrent
                                                                                ? "bg-[#FFF8DB]/80 border-[#F7C600]"
                                                                                : lvl.unlocked
                                                                                     ? "bg-[#FAF9F5]/60 border-zinc-200/70"
                                                                                     : "bg-white border-zinc-100"
                                                                      }`}
                                                                 >
                                                                      {lvl.unlocked ? (
                                                                           <span className="w-8 h-8 rounded-full bg-[#F7C600] text-[#1C1C1C] font-extrabold text-sm flex items-center justify-center shrink-0">
                                                                                {lvl.level}
                                                                           </span>
                                                                      ) : (
                                                                           <span className="w-8 h-8 rounded-full bg-zinc-100 text-zinc-400 flex items-center justify-center shrink-0">
                                                                                <Lock className="w-3.5 h-3.5" />
                                                                           </span>
                                                                      )}

                                                                      <div className="min-w-0 flex-1 leading-snug">
                                                                           <div className="flex items-center justify-between gap-2">
                                                                                <div className="flex items-center gap-1.5">
                                                                                     <span className="text-sm font-bold text-[#1C1C1C]">
                                                                                          {lvl.title}
                                                                                     </span>
                                                                                     {isCurrent && (
                                                                                          <span className="px-1.5 py-0.5 rounded-full bg-[#1C1C1C] text-[#F7C600] text-[9px] font-bold">
                                                                                               Current
                                                                                          </span>
                                                                                     )}
                                                                                </div>
                                                                                <span className="text-[11px] font-semibold text-zinc-400 tabular-nums">
                                                                                     {lvl.minPoints.toLocaleString()} pts
                                                                                </span>
                                                                           </div>

                                                                           {Array.isArray(lvl.unlockCourses) &&
                                                                                lvl.unlockCourses.length > 0 && (
                                                                                     <p className="text-xs text-zinc-600 mt-0.5">
                                                                                          Unlock{" "}
                                                                                          {lvl.unlockCourses.map((c, idx) => (
                                                                                               <span key={c._id}>
                                                                                                    {idx > 0 ? ", " : ""}
                                                                                                    <Link
                                                                                                         href={`/lms/classroom/course?id=${c._id}`}
                                                                                                         className="text-[#3B5BDB] font-semibold hover:underline"
                                                                                                    >
                                                                                                         &ldquo;{c.title}&rdquo;
                                                                                                    </Link>
                                                                                               </span>
                                                                                          ))}
                                                                                     </p>
                                                                                )}

                                                                           <p className="text-[11px] text-zinc-500 mt-0.5">
                                                                                {lvl.memberPercent}% of members
                                                                           </p>
                                                                      </div>
                                                                 </div>
                                                            );
                                                       })}
                                                  </div>
                                             ))}
                                        </div>
                                   </div>
                              </div>
                         </div>

                         {/* Last Updated Timestamp */}
                         <div className="flex items-center justify-between px-1">
                              <p className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
                                   <Clock className="w-3.5 h-3.5" />
                                   <span>{formatLastUpdated(data?.lastUpdated)}</span>
                              </p>
                              <span className="text-xs text-zinc-400 hidden sm:inline">
                                   {data?.totalMembers || 0} members ranked
                              </span>
                         </div>

                         {/* 3-COLUMN LEADERBOARD CARDS */}
                         <div className="lms-lb-boards-grid">
                              <LeaderboardColumnCard
                                   title="Leaderboard (7-day)"
                                   subtitle="Active this week"
                                   icon={Flame}
                                   accentBg="#FFF4CC"
                                   accentColor="#B45309"
                                   entries={boards.sevenDay}
                                   showPlusPrefix
                                   selfRank={currentUser?.rank7d}
                                   selfPoints={currentUser?.sevenDayPoints || 0}
                              />
                              <LeaderboardColumnCard
                                   title="Leaderboard (30-day)"
                                   subtitle="Monthly momentum"
                                   icon={TrendingUp}
                                   accentBg="#FFEDD5"
                                   accentColor="#C2410C"
                                   entries={boards.thirtyDay}
                                   showPlusPrefix
                                   selfRank={currentUser?.rank30d}
                                   selfPoints={currentUser?.thirtyDayPoints || 0}
                              />
                              <LeaderboardColumnCard
                                   title="Leaderboard (all-time)"
                                   subtitle="Overall top contributors"
                                   icon={Trophy}
                                   accentBg="#EEF2FF"
                                   accentColor="#3B5BDB"
                                   entries={boards.allTime}
                                   showPlusPrefix={false}
                                   selfRank={currentUser?.rankAllTime}
                                   selfPoints={currentUser?.points || 0}
                              />
                         </div>
                    </>
               )}

               {/* HOW POINTS & LEVELS WORK MODAL */}
               {rulesModalOpen && (
                    <div
                         onClick={() => setRulesModalOpen(false)}
                         className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
                    >
                         <div
                              onClick={(e) => e.stopPropagation()}
                              className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl border border-zinc-200"
                         >
                              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                                   <div className="flex items-center gap-2">
                                        <Award className="w-5 h-5 text-[#f36600]" />
                                        <p className="text-base font-bold text-[#1C1C1C]">
                                             How Points &amp; Levels Work
                                        </p>
                                   </div>
                                   <button
                                        type="button"
                                        onClick={() => setRulesModalOpen(false)}
                                        className="normal-case p-1.5 rounded-lg text-zinc-400 hover:text-[#1C1C1C] cursor-pointer"
                                   >
                                        <X className="w-4 h-4" />
                                   </button>
                              </div>

                              <div className="space-y-2">
                                   <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                                        Earn Points
                                   </p>
                                   <div className="bg-[#F7F6F2] rounded-xl p-3.5 space-y-2.5">
                                        {(data?.pointRules || []).map((rule) => (
                                             <div
                                                  key={rule.action}
                                                  className="flex items-center justify-between text-xs"
                                             >
                                                  <span className="text-zinc-700 font-medium">{rule.action}</span>
                                                  <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] font-bold text-[#3B5BDB]">
                                                       {rule.points}
                                                  </span>
                                             </div>
                                        ))}
                                   </div>
                              </div>

                              <div className="space-y-2">
                                   <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                                        Level Thresholds
                                   </p>
                                   <div className="grid grid-cols-3 gap-2">
                                        {levels.map((lvl) => (
                                             <div
                                                  key={lvl.level}
                                                  className={`p-2 rounded-xl border text-center ${
                                                       lvl.unlocked
                                                            ? "bg-[#FFF8DB] border-[#F7C600]"
                                                            : "bg-zinc-50 border-zinc-200"
                                                  }`}
                                             >
                                                  <p className="text-xs font-bold text-[#1C1C1C]">{lvl.title}</p>
                                                  <p className="text-[11px] text-zinc-500 tabular-nums">
                                                       {lvl.minPoints.toLocaleString()} pts
                                                  </p>
                                             </div>
                                        ))}
                                   </div>
                              </div>

                              <div className="flex items-center justify-between pt-2 border-t border-zinc-100 text-[11px] text-zinc-500">
                                   <span className="inline-flex items-center gap-1">
                                        <Sparkles className="w-3.5 h-3.5 text-[#F7C600]" /> Stay active in Community &amp; Classroom
                                   </span>
                                   <button
                                        type="button"
                                        onClick={() => setRulesModalOpen(false)}
                                        className="normal-case px-3.5 py-1.5 rounded-xl bg-[#1C1C1C] text-white font-bold cursor-pointer"
                                   >
                                        Got it
                                   </button>
                              </div>
                         </div>
                    </div>
               )}
          </div>
     );
}
