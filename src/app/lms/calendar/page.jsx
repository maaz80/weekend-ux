"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
     Calendar as CalendarIcon,
     ChevronLeft,
     ChevronRight,
     Clock,
     ExternalLink,
     List,
     MapPin,
     Pencil,
     Plus,
     Trash2,
     User,
     Video,
     X,
} from "lucide-react";
import { useLmsAuth } from "@/context/LmsAuthContext";
import {
     createLmsEvent,
     deleteLmsEvent,
     fetchLmsEvents,
     updateLmsEvent,
} from "@/utils/lmsApi";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const EVENT_CATEGORIES = [
     "Live Call",
     "Workshop",
     "Q&A",
     "Cohort Session",
     "Deadline",
     "Community Event",
];

const CATEGORY_BADGE_STYLES = {
     "Live Call": { bg: "#FFF4CC", text: "#92400E", dot: "#F7C600" },
     Workshop: { bg: "#FFEDD5", text: "#9A3412", dot: "#F36600" },
     "Q&A": { bg: "#DBEAFE", text: "#1E40AF", dot: "#2563EB" },
     "Cohort Session": { bg: "#D1FAE5", text: "#065F46", dot: "#10B981" },
     Deadline: { bg: "#FEE2E2", text: "#991B1B", dot: "#EF4444" },
     "Community Event": { bg: "#EDE9FE", text: "#5B21B6", dot: "#8B5CF6" },
};

const toLocalDateKey = (dateInput) => {
     const d = new Date(dateInput);
     const y = d.getFullYear();
     const m = String(d.getMonth() + 1).padStart(2, "0");
     const day = String(d.getDate()).padStart(2, "0");
     return `${y}-${m}-${day}`;
};

const toLocalDateTimeInputValue = (dateInput) => {
     const d = new Date(dateInput);
     const y = d.getFullYear();
     const m = String(d.getMonth() + 1).padStart(2, "0");
     const day = String(d.getDate()).padStart(2, "0");
     const hr = String(d.getHours()).padStart(2, "0");
     const min = String(d.getMinutes()).padStart(2, "0");
     return `${y}-${m}-${day}T${hr}:${min}`;
};

const formatCompactTime = (dateInput) => {
     const d = new Date(dateInput);
     return d
          .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
          .replace(" ", "")
          .toLowerCase();
};

const formatTimeRange = (startInput, endInput, allDay = false) => {
     if (allDay) return "All day";
     const startStr = new Date(startInput).toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
     });
     const endStr = new Date(endInput).toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
     });
     return `${startStr} – ${endStr}`;
};

const formatHeaderClock = (now) => {
     const timePart = now
          .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
          .replace(" ", "")
          .toLowerCase();
     try {
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
          const city = tz.includes("/") ? tz.split("/").pop().replace(/_/g, " ") : tz;
          return city ? `${timePart} ${city} time` : timePart;
     } catch {
          return timePart;
     }
};

const buildMonthGrid = (year, month) => {
     const firstOfMonth = new Date(year, month, 1);
     // Monday = 0 ... Sunday = 6
     const startOffset = (firstOfMonth.getDay() + 6) % 7;
     const gridStart = new Date(year, month, 1 - startOffset);

     const lastOfMonth = new Date(year, month + 1, 0);
     const endOffset = (7 - ((lastOfMonth.getDay() + 6) % 7) - 1 + 7) % 7;
     const totalDays = startOffset + lastOfMonth.getDate() + endOffset;
     const cellCount = Math.max(35, totalDays);

     const cells = [];
     for (let i = 0; i < cellCount; i += 1) {
          const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
          cells.push({
               date,
               dayNum: date.getDate(),
               isCurrentMonth: date.getMonth() === month && date.getFullYear() === year,
               dateKey: toLocalDateKey(date),
          });
     }
     return cells;
};

const buildGoogleCalendarUrl = (ev) => {
     const toGCal = (d) =>
          new Date(d)
               .toISOString()
               .replace(/[-:]/g, "")
               .replace(/\.\d{3}Z$/, "Z");
     const params = new URLSearchParams({
          action: "TEMPLATE",
          text: ev.title || "Weekend UX Event",
          dates: `${toGCal(ev.startTime)}/${toGCal(ev.endTime)}`,
          details: [ev.description, ev.meetingUrl ? `Join link: ${ev.meetingUrl}` : ""]
               .filter(Boolean)
               .join("\n\n"),
          location: ev.meetingUrl || ev.locationLabel || "Online",
     });
     return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

export default function LmsCalendarPage() {
     const { lmsUser, lmsSearchQuery } = useLmsAuth();
     const isLmsAdmin = lmsUser?.role === "admin";

     const [nowClock, setNowClock] = useState(() => new Date());
     const [viewDate, setViewDate] = useState(() => {
          const d = new Date();
          return new Date(d.getFullYear(), d.getMonth(), 1);
     });
     const [selectedDateKey, setSelectedDateKey] = useState(() => toLocalDateKey(new Date()));
     const [viewMode, setViewMode] = useState("grid"); // "grid" | "list"

     const [events, setEvents] = useState([]);
     const [loading, setLoading] = useState(true);
     const [error, setError] = useState("");

     // Detail modal & Day overflow modal
     const [activeEvent, setActiveEvent] = useState(null);
     const [dayModalKey, setDayModalKey] = useState(null);

     // Admin Create/Edit modal
     const [formOpen, setFormOpen] = useState(false);
     const [editingEventId, setEditingEventId] = useState(null);
     const [formTitle, setFormTitle] = useState("");
     const [formCategory, setFormCategory] = useState("Live Call");
     const [formStart, setFormStart] = useState("");
     const [formEnd, setFormEnd] = useState("");
     const [formAllDay, setFormAllDay] = useState(false);
     const [formHost, setFormHost] = useState("Weekend UX Team");
     const [formLocation, setFormLocation] = useState("Online (Zoom)");
     const [formMeetingUrl, setFormMeetingUrl] = useState("");
     const [formDescription, setFormDescription] = useState("");
     const [saving, setSaving] = useState(false);
     const [formError, setFormError] = useState("");

     // Update live clock every 30s
     useEffect(() => {
          const interval = setInterval(() => setNowClock(new Date()), 30000);
          return () => clearInterval(interval);
     }, []);

     const year = viewDate.getFullYear();
     const month = viewDate.getMonth();
     const cells = useMemo(() => buildMonthGrid(year, month), [year, month]);
     const todayKey = toLocalDateKey(nowClock);

     const loadEvents = useCallback(async () => {
          setLoading(true);
          setError("");
          try {
               const gridFirst = cells[0]?.date;
               const gridLast = cells[cells.length - 1]?.date;
               const start = new Date(
                    gridFirst.getFullYear(),
                    gridFirst.getMonth(),
                    gridFirst.getDate(),
                    0,
                    0,
                    0,
                    0
               ).toISOString();
               const end = new Date(
                    gridLast.getFullYear(),
                    gridLast.getMonth(),
                    gridLast.getDate(),
                    23,
                    59,
                    59,
                    999
               ).toISOString();

               const data = await fetchLmsEvents({
                    start,
                    end,
                    search: lmsSearchQuery,
               });
               setEvents(Array.isArray(data.events) ? data.events : []);
          } catch (err) {
               setError(err.message || "Failed to load calendar events");
          } finally {
               setLoading(false);
          }
     }, [cells, lmsSearchQuery]);

     useEffect(() => {
          const timer = setTimeout(() => {
               loadEvents();
          }, 150);
          return () => clearTimeout(timer);
     }, [loadEvents]);

     // Map events onto every day key they span
     const eventsByDateKey = useMemo(() => {
          const map = new Map();
          const cellKeySet = new Set(cells.map((c) => c.dateKey));

          for (const ev of events) {
               const startD = new Date(ev.startTime);
               const endD = new Date(ev.endTime || ev.startTime);
               const cursor = new Date(startD.getFullYear(), startD.getMonth(), startD.getDate());
               const endDay = new Date(endD.getFullYear(), endD.getMonth(), endD.getDate());

               let safety = 0;
               while (cursor <= endDay && safety < 60) {
                    const key = toLocalDateKey(cursor);
                    if (cellKeySet.has(key)) {
                         if (!map.has(key)) map.set(key, []);
                         map.get(key).push(ev);
                    }
                    cursor.setDate(cursor.getDate() + 1);
                    safety += 1;
               }
          }
          return map;
     }, [events, cells]);

     const monthEventsForList = useMemo(() => {
          return [...events].sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
     }, [events]);

     const selectedDayEvents = useMemo(
          () => eventsByDateKey.get(selectedDateKey) || [],
          [eventsByDateKey, selectedDateKey]
     );

     const dayModalEvents = useMemo(
          () => (dayModalKey ? eventsByDateKey.get(dayModalKey) || [] : []),
          [eventsByDateKey, dayModalKey]
     );

     const handlePrevMonth = () => {
          setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
     };

     const handleNextMonth = () => {
          setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
     };

     const handleToday = () => {
          const now = new Date();
          setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
          setSelectedDateKey(toLocalDateKey(now));
     };

     const openCreateModal = (presetDate = null) => {
          const base = presetDate ? new Date(presetDate) : new Date();
          base.setHours(19, 0, 0, 0);
          const end = new Date(base.getTime() + 60 * 60 * 1000);

          setEditingEventId(null);
          setFormTitle("");
          setFormCategory("Live Call");
          setFormStart(toLocalDateTimeInputValue(base));
          setFormEnd(toLocalDateTimeInputValue(end));
          setFormAllDay(false);
          setFormHost(lmsUser?.name || "Weekend UX Team");
          setFormLocation("Online (Zoom)");
          setFormMeetingUrl("");
          setFormDescription("");
          setFormError("");
          setFormOpen(true);
     };

     const openEditModal = (ev) => {
          setActiveEvent(null);
          setEditingEventId(ev._id);
          setFormTitle(ev.title || "");
          setFormCategory(ev.category || "Live Call");
          setFormStart(toLocalDateTimeInputValue(ev.startTime));
          setFormEnd(toLocalDateTimeInputValue(ev.endTime || ev.startTime));
          setFormAllDay(Boolean(ev.allDay));
          setFormHost(ev.hostName || "Weekend UX Team");
          setFormLocation(ev.locationLabel || "Online (Zoom)");
          setFormMeetingUrl(ev.meetingUrl || "");
          setFormDescription(ev.description || "");
          setFormError("");
          setFormOpen(true);
     };

     const handleSaveEvent = async (e) => {
          e.preventDefault();
          setFormError("");

          if (!formTitle.trim()) {
               setFormError("Event title is required.");
               return;
          }
          const startDate = new Date(formStart);
          const endDate = new Date(formEnd);
          if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
               setFormError("Please enter valid start and end times.");
               return;
          }
          if (endDate < startDate) {
               setFormError("End time must be after start time.");
               return;
          }

          setSaving(true);
          try {
               const payload = {
                    title: formTitle.trim(),
                    category: formCategory,
                    startTime: startDate.toISOString(),
                    endTime: endDate.toISOString(),
                    allDay: formAllDay,
                    hostName: formHost.trim() || "Weekend UX Team",
                    locationLabel: formLocation.trim() || "Online (Zoom)",
                    meetingUrl: formMeetingUrl.trim(),
                    description: formDescription.trim(),
               };

               if (editingEventId) {
                    await updateLmsEvent(editingEventId, payload);
               } else {
                    await createLmsEvent(payload);
               }
               setFormOpen(false);
               await loadEvents();
          } catch (err) {
               setFormError(err.message || "Failed to save event");
          } finally {
               setSaving(false);
          }
     };

     const handleDeleteEvent = async (eventId) => {
          if (!window.confirm("Delete this calendar event?")) return;
          try {
               await deleteLmsEvent(eventId);
               setActiveEvent(null);
               await loadEvents();
          } catch (err) {
               setError(err.message || "Failed to delete event");
          }
     };

     const monthLabel = viewDate.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
     });

     return (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4">
               <style>{`
                    .lms-cal-grid-7 {
                         display: grid;
                         grid-template-columns: repeat(7, minmax(0, 1fr));
                    }
                    .lms-cal-cell {
                         min-height: 64px;
                         padding: 6px;
                         display: flex;
                         flex-direction: column;
                         background-color: #ffffff;
                         transition: background-color 150ms ease;
                    }
                    .lms-cal-cell:hover {
                         background-color: #fafafa;
                    }
                    .lms-cal-toolbar {
                         display: flex;
                         align-items: center;
                         justify-content: space-between;
                         gap: 12px;
                    }
                    .lms-cal-today-wrap {
                         display: none;
                    }
                    .lms-cal-month-title {
                         font-size: 16px;
                         line-height: 1.25;
                         font-weight: 700;
                         color: #1C1C1C;
                         white-space: nowrap;
                    }
                    @media (min-width: 640px) {
                         .lms-cal-toolbar {
                              display: grid;
                              grid-template-columns: 1fr auto 1fr;
                              gap: 16px;
                         }
                         .lms-cal-today-wrap {
                              display: flex;
                              align-items: center;
                              gap: 8px;
                              justify-self: start;
                         }
                         .lms-cal-toolbar-right {
                              justify-self: end;
                         }
                         .lms-cal-month-title {
                              font-size: 18px;
                         }
                         .lms-cal-cell {
                              min-height: 156px;
                              padding: 10px 12px;
                         }
                    }
               `}</style>
               {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-xl text-xs font-medium">
                         {error}
                    </div>
               )}

               {/* Main Calendar Card */}
               <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
                    {/* Calendar Toolbar */}
                    <div className="px-4 sm:px-6 py-4 border-b border-zinc-200 lms-cal-toolbar">
                         {/* Left: Today button (Desktop only) */}
                         <div className="lms-cal-today-wrap">
                              <button
                                   type="button"
                                   onClick={handleToday}
                                   className="normal-case px-4 py-1.5 rounded-full border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-medium text-zinc-700 transition cursor-pointer"
                              >
                                   Today
                              </button>
                         </div>

                         {/* Center: Month switcher + local clock */}
                         <div className="flex flex-col items-start sm:items-center text-left sm:text-center min-w-0">
                              <div className="flex items-center gap-3 sm:gap-6">
                                   <button
                                        type="button"
                                        onClick={handlePrevMonth}
                                        aria-label="Previous month"
                                        className="normal-case p-1.5 rounded-lg text-zinc-500 hover:text-[#1C1C1C] hover:bg-zinc-100 transition cursor-pointer"
                                   >
                                        <ChevronLeft className="w-4 h-4" />
                                   </button>
                                   <p className="lms-cal-month-title">
                                        {monthLabel}
                                   </p>
                                   <button
                                        type="button"
                                        onClick={handleNextMonth}
                                        aria-label="Next month"
                                        className="normal-case p-1.5 rounded-lg text-zinc-500 hover:text-[#1C1C1C] hover:bg-zinc-100 transition cursor-pointer"
                                   >
                                        <ChevronRight className="w-4 h-4" />
                                   </button>
                              </div>
                              <p className="text-[11px] text-zinc-500 mt-0.5 truncate pl-2 sm:pl-0">
                                   {formatHeaderClock(nowClock)}
                              </p>
                         </div>

                         {/* Right: Admin Add + List / Grid Toggle */}
                         <div className="lms-cal-toolbar-right flex items-center gap-2 shrink-0">
                              {isLmsAdmin && (
                                   <button
                                        type="button"
                                        onClick={() => openCreateModal()}
                                        className="normal-case inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#F7C600] hover:bg-[#e5b800] text-[#1C1C1C] text-xs font-bold transition cursor-pointer"
                                   >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span className="hidden sm:inline">Add Event</span>
                                   </button>
                              )}

                              <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-white p-0.5">
                                   <button
                                        type="button"
                                        onClick={() => setViewMode("list")}
                                        aria-label="List view"
                                        title="List view"
                                        className={`normal-case p-2 rounded-lg transition cursor-pointer ${
                                             viewMode === "list"
                                                  ? "bg-zinc-200/80 text-[#1C1C1C]"
                                                  : "text-zinc-500 hover:text-[#1C1C1C]"
                                        }`}
                                   >
                                        <List className="w-4 h-4" />
                                   </button>
                                   <button
                                        type="button"
                                        onClick={() => setViewMode("grid")}
                                        aria-label="Calendar grid view"
                                        title="Calendar grid view"
                                        className={`normal-case p-2 rounded-lg transition cursor-pointer ${
                                             viewMode === "grid"
                                                  ? "bg-zinc-200/80 text-[#1C1C1C]"
                                                  : "text-zinc-500 hover:text-[#1C1C1C]"
                                        }`}
                                   >
                                        <CalendarIcon className="w-4 h-4" />
                                   </button>
                              </div>
                         </div>
                    </div>

                    {viewMode === "grid" ? (
                         <>
                              {/* Weekday Headers */}
                              <div className="lms-cal-grid-7 border-b border-zinc-200 bg-white">
                                   {WEEKDAYS.map((day) => (
                                        <div
                                             key={day}
                                             className="py-3 text-center text-xs font-bold text-[#1C1C1C]"
                                        >
                                             {day}
                                        </div>
                                   ))}
                              </div>

                              {/* Calendar Days Grid */}
                              <div className="lms-cal-grid-7 bg-white">
                                   {cells.map((cell, idx) => {
                                        const dayEvents = eventsByDateKey.get(cell.dateKey) || [];
                                        const isToday = cell.dateKey === todayKey;
                                        const isSelected = cell.dateKey === selectedDateKey;
                                        const visibleEvents = dayEvents.slice(0, 3);
                                        const overflowCount = Math.max(0, dayEvents.length - 3);
                                        const isLastCol = (idx + 1) % 7 === 0;
                                        const isLastRow = idx >= cells.length - 7;

                                        return (
                                             <div
                                                  key={cell.dateKey}
                                                  onClick={() => setSelectedDateKey(cell.dateKey)}
                                                  style={{
                                                       borderRight: !isLastCol ? "1px solid #ececec" : "none",
                                                       borderBottom: !isLastRow ? "1px solid #ececec" : "none",
                                                  }}
                                                  className={`lms-cal-cell group cursor-pointer ${
                                                       isSelected ? "sm:bg-white bg-[#FFFBEB]" : ""
                                                  }`}
                                             >
                                                  {/* Day Number Row */}
                                                  <div className="flex items-center justify-between mb-1">
                                                       <span
                                                            className={`text-xs inline-flex items-center justify-center ${
                                                                 isToday
                                                                      ? "w-6 h-6 rounded-full bg-[#F7C600] text-[#1C1C1C] font-bold"
                                                                      : cell.isCurrentMonth
                                                                           ? "text-[#1C1C1C] font-medium"
                                                                           : "text-zinc-400 font-normal"
                                                            }`}
                                                       >
                                                            {cell.dayNum}
                                                       </span>

                                                       {isLmsAdmin && (
                                                            <button
                                                                 type="button"
                                                                 onClick={(e) => {
                                                                      e.stopPropagation();
                                                                      openCreateModal(cell.date);
                                                                 }}
                                                                 title="Add event on this day"
                                                                 className="normal-case hidden sm:inline-flex opacity-0 group-hover:opacity-100 focus:opacity-100 p-0.5 rounded text-zinc-400 hover:text-[#1C1C1C] hover:bg-zinc-100 transition cursor-pointer"
                                                            >
                                                                 <Plus className="w-3.5 h-3.5" />
                                                            </button>
                                                       )}
                                                  </div>

                                                  {/* Desktop Event Pills */}
                                                  <div className="hidden sm:flex flex-col gap-1 min-w-0">
                                                       {visibleEvents.map((ev) => {
                                                            const catStyle =
                                                                 CATEGORY_BADGE_STYLES[ev.category] ||
                                                                 CATEGORY_BADGE_STYLES["Live Call"];
                                                            return (
                                                                 <button
                                                                      key={ev._id}
                                                                      type="button"
                                                                      onClick={(e) => {
                                                                           e.stopPropagation();
                                                                           setActiveEvent(ev);
                                                                      }}
                                                                      style={{ backgroundColor: catStyle.bg, color: catStyle.text }}
                                                                      className="normal-case w-full text-left px-1.5 py-1 rounded-md text-[11px] font-semibold leading-tight truncate flex items-center gap-1 hover:brightness-95 transition cursor-pointer"
                                                                 >
                                                                      <span
                                                                           className="w-1.5 h-1.5 rounded-full shrink-0"
                                                                           style={{ backgroundColor: ev.color || catStyle.dot }}
                                                                      />
                                                                      {!ev.allDay && (
                                                                           <span className="opacity-80 shrink-0">
                                                                                {formatCompactTime(ev.startTime)}
                                                                           </span>
                                                                      )}
                                                                      <span className="truncate">{ev.title}</span>
                                                                 </button>
                                                            );
                                                       })}
                                                       {overflowCount > 0 && (
                                                            <button
                                                                 type="button"
                                                                 onClick={(e) => {
                                                                      e.stopPropagation();
                                                                      setDayModalKey(cell.dateKey);
                                                                 }}
                                                                 className="normal-case text-left px-1.5 text-[11px] font-bold text-[#f36600] hover:underline cursor-pointer"
                                                            >
                                                                 +{overflowCount} more
                                                            </button>
                                                       )}
                                                  </div>

                                                  {/* Mobile Event Dots */}
                                                  {dayEvents.length > 0 && (
                                                       <div className="sm:hidden flex flex-wrap items-center gap-1 mt-auto pt-1">
                                                            {dayEvents.slice(0, 3).map((ev) => {
                                                                 const catStyle =
                                                                      CATEGORY_BADGE_STYLES[ev.category] ||
                                                                      CATEGORY_BADGE_STYLES["Live Call"];
                                                                 return (
                                                                      <span
                                                                           key={ev._id}
                                                                           className="w-2 h-2 rounded-full"
                                                                           style={{ backgroundColor: ev.color || catStyle.dot }}
                                                                      />
                                                                 );
                                                            })}
                                                            {dayEvents.length > 3 && (
                                                                 <span className="text-[9px] font-bold text-zinc-500">
                                                                      +{dayEvents.length - 3}
                                                                 </span>
                                                            )}
                                                       </div>
                                                  )}
                                             </div>
                                        );
                                   })}
                              </div>
                         </>
                    ) : (
                         /* LIST / AGENDA VIEW */
                         <div className="divide-y divide-zinc-100">
                              {loading ? (
                                   <div className="p-6 space-y-3 animate-pulse">
                                        {[1, 2, 3].map((n) => (
                                             <div key={n} className="h-20 rounded-xl bg-zinc-100" />
                                        ))}
                                   </div>
                              ) : monthEventsForList.length === 0 ? (
                                   <div className="p-12 text-center">
                                        <CalendarIcon className="w-10 h-10 text-zinc-300 mx-auto mb-2.5" />
                                        <p className="text-sm font-bold text-[#1C1C1C]">
                                             No events scheduled for {monthLabel}
                                        </p>
                                        <p className="text-xs text-zinc-500 mt-1">
                                             Switch months or check back soon for upcoming live sessions and workshops.
                                        </p>
                                   </div>
                              ) : (
                                   monthEventsForList.map((ev) => {
                                        const start = new Date(ev.startTime);
                                        const catStyle =
                                             CATEGORY_BADGE_STYLES[ev.category] ||
                                             CATEGORY_BADGE_STYLES["Live Call"];
                                        return (
                                             <div
                                                  key={ev._id}
                                                  onClick={() => setActiveEvent(ev)}
                                                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF9F5] transition cursor-pointer"
                                             >
                                                  <div className="flex items-start gap-4 min-w-0">
                                                       <div className="w-14 h-14 rounded-xl bg-[#F7F6F2] border border-zinc-200 flex flex-col items-center justify-center shrink-0">
                                                            <span className="text-[10px] font-bold uppercase text-[#f36600]">
                                                                 {start.toLocaleDateString("en-US", { month: "short" })}
                                                            </span>
                                                            <span className="text-lg font-bold text-[#1C1C1C] leading-none mt-0.5">
                                                                 {start.getDate()}
                                                            </span>
                                                       </div>

                                                       <div className="min-w-0 space-y-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                 <span
                                                                      style={{ backgroundColor: catStyle.bg, color: catStyle.text }}
                                                                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                                                                 >
                                                                      {ev.category}
                                                                 </span>
                                                                 <span className="text-xs text-zinc-500 inline-flex items-center gap-1">
                                                                      <Clock className="w-3.5 h-3.5" />
                                                                      {formatTimeRange(ev.startTime, ev.endTime, ev.allDay)}
                                                                 </span>
                                                            </div>
                                                            <h3 className="text-sm sm:text-base font-bold text-[#1C1C1C]">
                                                                 {ev.title}
                                                            </h3>
                                                            {ev.description && (
                                                                 <p className="text-xs text-zinc-500 line-clamp-2">
                                                                      {ev.description}
                                                                 </p>
                                                            )}
                                                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-500 pt-0.5">
                                                                 <span className="inline-flex items-center gap-1">
                                                                      <User className="w-3 h-3" /> {ev.hostName || "Weekend UX Team"}
                                                                 </span>
                                                                 <span className="inline-flex items-center gap-1">
                                                                      <MapPin className="w-3 h-3" /> {ev.locationLabel || "Online"}
                                                                 </span>
                                                            </div>
                                                       </div>
                                                  </div>

                                                  <div className="flex items-center gap-2 shrink-0">
                                                       {ev.meetingUrl && (
                                                            <a
                                                                 href={ev.meetingUrl}
                                                                 target="_blank"
                                                                 rel="noopener noreferrer"
                                                                 onClick={(e) => e.stopPropagation()}
                                                                 className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F7C600] hover:bg-[#e5b800] text-[#1C1C1C] text-xs font-bold transition"
                                                            >
                                                                 <Video className="w-3.5 h-3.5" />
                                                                 <span>Join</span>
                                                            </a>
                                                       )}
                                                       {isLmsAdmin && (
                                                            <>
                                                                 <button
                                                                      type="button"
                                                                      onClick={(e) => {
                                                                           e.stopPropagation();
                                                                           openEditModal(ev);
                                                                      }}
                                                                      className="p-2 rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                                                                      title="Edit event"
                                                                 >
                                                                      <Pencil className="w-3.5 h-3.5" />
                                                                 </button>
                                                                 <button
                                                                      type="button"
                                                                      onClick={(e) => {
                                                                           e.stopPropagation();
                                                                           handleDeleteEvent(ev._id);
                                                                      }}
                                                                      className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                                                                      title="Delete event"
                                                                 >
                                                                      <Trash2 className="w-3.5 h-3.5" />
                                                                 </button>
                                                            </>
                                                       )}
                                                  </div>
                                             </div>
                                        );
                                   })
                              )}
                         </div>
                    )}
               </div>

               {/* Mobile Selected Day Schedule Panel (so phone users always see full event details cleanly) */}
               {viewMode === "grid" && (
                    <div className="sm:hidden bg-white rounded-2xl border border-zinc-200 p-4 space-y-3 shadow-xs">
                         <div className="flex items-center justify-between">
                              <h2 className="text-sm font-bold text-[#1C1C1C]">
                                   {new Date(`${selectedDateKey}T00:00:00`).toLocaleDateString("en-US", {
                                        weekday: "short",
                                        month: "short",
                                        day: "numeric",
                                   })}
                              </h2>
                              {isLmsAdmin && (
                                   <button
                                        type="button"
                                        onClick={() => openCreateModal(new Date(`${selectedDateKey}T00:00:00`))}
                                        className="text-xs font-bold text-[#f36600] inline-flex items-center gap-1"
                                   >
                                        <Plus className="w-3.5 h-3.5" /> Add
                                   </button>
                              )}
                         </div>

                         {selectedDayEvents.length === 0 ? (
                              <p className="text-xs text-zinc-500">No events on this day.</p>
                         ) : (
                              <div className="space-y-2">
                                   {selectedDayEvents.map((ev) => {
                                        const catStyle =
                                             CATEGORY_BADGE_STYLES[ev.category] ||
                                             CATEGORY_BADGE_STYLES["Live Call"];
                                        return (
                                             <button
                                                  key={ev._id}
                                                  type="button"
                                                  onClick={() => setActiveEvent(ev)}
                                                  className="w-full text-left p-3 rounded-xl border border-zinc-200 bg-[#FAF9F5] flex items-center justify-between gap-3"
                                             >
                                                  <div className="min-w-0">
                                                       <span
                                                            style={{ backgroundColor: catStyle.bg, color: catStyle.text }}
                                                            className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mb-1"
                                                       >
                                                            {ev.category}
                                                       </span>
                                                       <p className="text-xs font-bold text-[#1C1C1C] truncate">
                                                            {ev.title}
                                                       </p>
                                                       <p className="text-[11px] text-zinc-500 mt-0.5">
                                                            {formatTimeRange(ev.startTime, ev.endTime, ev.allDay)}
                                                       </p>
                                                  </div>
                                                  <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                                             </button>
                                        );
                                   })}
                              </div>
                         )}
                    </div>
               )}

               {/* EVENT DETAIL MODAL */}
               {activeEvent && (
                    <div
                         onClick={() => setActiveEvent(null)}
                         className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
                    >
                         <div
                              onClick={(e) => e.stopPropagation()}
                              className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl border border-zinc-200"
                         >
                              <div className="flex items-start justify-between gap-3">
                                   <div>
                                        <span
                                             style={{
                                                  backgroundColor: (CATEGORY_BADGE_STYLES[activeEvent.category] || CATEGORY_BADGE_STYLES["Live Call"]).bg,
                                                  color: (CATEGORY_BADGE_STYLES[activeEvent.category] || CATEGORY_BADGE_STYLES["Live Call"]).text,
                                             }}
                                             className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                                        >
                                             {activeEvent.category}
                                        </span>
                                        <h2 className="text-xl font-bold text-[#1C1C1C] mt-2">
                                             {activeEvent.title}
                                        </h2>
                                   </div>
                                   <button
                                        type="button"
                                        onClick={() => setActiveEvent(null)}
                                        className="p-1.5 rounded-lg text-zinc-400 hover:text-[#1C1C1C] hover:bg-zinc-100 cursor-pointer"
                                   >
                                        <X className="w-5 h-5" />
                                   </button>
                              </div>

                              <div className="space-y-2 text-xs text-zinc-600 bg-[#F7F6F2] p-3.5 rounded-xl">
                                   <div className="flex items-center gap-2 font-semibold text-[#1C1C1C]">
                                        <CalendarIcon className="w-4 h-4 text-[#f36600] shrink-0" />
                                        <span>
                                             {new Date(activeEvent.startTime).toLocaleDateString("en-US", {
                                                  weekday: "long",
                                                  month: "long",
                                                  day: "numeric",
                                                  year: "numeric",
                                             })}
                                        </span>
                                   </div>
                                   <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4 text-zinc-500 shrink-0" />
                                        <span>
                                             {formatTimeRange(activeEvent.startTime, activeEvent.endTime, activeEvent.allDay)}
                                        </span>
                                   </div>
                                   <div className="flex items-center gap-2">
                                        <User className="w-4 h-4 text-zinc-500 shrink-0" />
                                        <span>Hosted by {activeEvent.hostName || "Weekend UX Team"}</span>
                                   </div>
                                   <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-zinc-500 shrink-0" />
                                        <span>{activeEvent.locationLabel || "Online"}</span>
                                   </div>
                              </div>

                              {activeEvent.description && (
                                   <p className="text-sm text-zinc-700 whitespace-pre-line leading-relaxed">
                                        {activeEvent.description}
                                   </p>
                              )}

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-100">
                                   <div className="flex flex-wrap items-center gap-2">
                                        {activeEvent.meetingUrl && (
                                             <a
                                                  href={activeEvent.meetingUrl}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F7C600] hover:bg-[#e5b800] text-[#1C1C1C] text-xs font-bold transition"
                                             >
                                                  <Video className="w-4 h-4" />
                                                  <span>Join Session</span>
                                                  <ExternalLink className="w-3.5 h-3.5" />
                                             </a>
                                        )}
                                        <a
                                             href={buildGoogleCalendarUrl(activeEvent)}
                                             target="_blank"
                                             rel="noopener noreferrer"
                                             className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-[#1C1C1C] text-xs font-semibold transition"
                                        >
                                             <CalendarIcon className="w-3.5 h-3.5" />
                                             <span>Add to Google Calendar</span>
                                        </a>
                                   </div>

                                   {isLmsAdmin && (
                                        <div className="flex items-center gap-2">
                                             <button
                                                  type="button"
                                                  onClick={() => openEditModal(activeEvent)}
                                                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                                             >
                                                  <Pencil className="w-3.5 h-3.5" /> Edit
                                             </button>
                                             <button
                                                  type="button"
                                                  onClick={() => handleDeleteEvent(activeEvent._id)}
                                                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                                             >
                                                  <Trash2 className="w-3.5 h-3.5" /> Delete
                                             </button>
                                        </div>
                                   )}
                              </div>
                         </div>
                    </div>
               )}

               {/* DAY OVERFLOW MODAL */}
               {dayModalKey && (
                    <div
                         onClick={() => setDayModalKey(null)}
                         className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
                    >
                         <div
                              onClick={(e) => e.stopPropagation()}
                              className="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 shadow-2xl border border-zinc-200"
                         >
                              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                                   <h3 className="text-base font-bold text-[#1C1C1C]">
                                        {new Date(`${dayModalKey}T00:00:00`).toLocaleDateString("en-US", {
                                             weekday: "long",
                                             month: "short",
                                             day: "numeric",
                                        })}
                                   </h3>
                                   <button
                                        type="button"
                                        onClick={() => setDayModalKey(null)}
                                        className="p-1 rounded-lg text-zinc-400 hover:text-[#1C1C1C] cursor-pointer"
                                   >
                                        <X className="w-4 h-4" />
                                   </button>
                              </div>
                              <div className="space-y-2 max-h-80 overflow-y-auto">
                                   {dayModalEvents.map((ev) => (
                                        <button
                                             key={ev._id}
                                             type="button"
                                             onClick={() => {
                                                  setDayModalKey(null);
                                                  setActiveEvent(ev);
                                             }}
                                             className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-[#F7C600] bg-[#FAF9F5] transition cursor-pointer"
                                        >
                                             <p className="text-xs font-bold text-[#1C1C1C]">{ev.title}</p>
                                             <p className="text-[11px] text-zinc-500 mt-0.5">
                                                  {formatTimeRange(ev.startTime, ev.endTime, ev.allDay)} • {ev.category}
                                             </p>
                                        </button>
                                   ))}
                              </div>
                         </div>
                    </div>
               )}

               {/* ADMIN CREATE / EDIT EVENT MODAL */}
               {formOpen && isLmsAdmin && (
                    <div
                         onClick={() => setFormOpen(false)}
                         className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
                    >
                         <div
                              onClick={(e) => e.stopPropagation()}
                              className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl border border-zinc-200"
                         >
                              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                                   <h2 className="text-lg font-bold text-[#1C1C1C]">
                                        {editingEventId ? "Edit Calendar Event" : "Schedule Calendar Event"}
                                   </h2>
                                   <button
                                        type="button"
                                        onClick={() => setFormOpen(false)}
                                        className="p-1.5 rounded-lg text-zinc-400 hover:text-[#1C1C1C] cursor-pointer"
                                   >
                                        <X className="w-5 h-5" />
                                   </button>
                              </div>

                              {formError && (
                                   <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl text-xs font-medium">
                                        {formError}
                                   </div>
                              )}

                              <form onSubmit={handleSaveEvent} className="space-y-3.5">
                                   <div>
                                        <label className="block text-xs font-bold text-[#1C1C1C] mb-1">Event Title *</label>
                                        <input
                                             type="text"
                                             value={formTitle}
                                             onChange={(e) => setFormTitle(e.target.value)}
                                             placeholder="e.g. Portfolio Review & Live Q&A"
                                             className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:border-[#F7C600]"
                                             required
                                        />
                                   </div>

                                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                             <label className="block text-xs font-bold text-[#1C1C1C] mb-1">Category</label>
                                             <select
                                                  value={formCategory}
                                                  onChange={(e) => setFormCategory(e.target.value)}
                                                  className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-sm bg-white focus:outline-none focus:border-[#F7C600]"
                                             >
                                                  {EVENT_CATEGORIES.map((cat) => (
                                                       <option key={cat} value={cat}>{cat}</option>
                                                  ))}
                                             </select>
                                        </div>
                                        <div>
                                             <label className="block text-xs font-bold text-[#1C1C1C] mb-1">Host Name</label>
                                             <input
                                                  type="text"
                                                  value={formHost}
                                                  onChange={(e) => setFormHost(e.target.value)}
                                                  placeholder="Weekend UX Team"
                                                  className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:border-[#F7C600]"
                                             />
                                        </div>
                                   </div>

                                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                             <label className="block text-xs font-bold text-[#1C1C1C] mb-1">Start Date &amp; Time *</label>
                                             <input
                                                  type="datetime-local"
                                                  value={formStart}
                                                  onChange={(e) => setFormStart(e.target.value)}
                                                  className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-xs focus:outline-none focus:border-[#F7C600]"
                                                  required
                                             />
                                        </div>
                                        <div>
                                             <label className="block text-xs font-bold text-[#1C1C1C] mb-1">End Date &amp; Time *</label>
                                             <input
                                                  type="datetime-local"
                                                  value={formEnd}
                                                  onChange={(e) => setFormEnd(e.target.value)}
                                                  className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-xs focus:outline-none focus:border-[#F7C600]"
                                                  required
                                             />
                                        </div>
                                   </div>

                                   <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer">
                                        <input
                                             type="checkbox"
                                             checked={formAllDay}
                                             onChange={(e) => setFormAllDay(e.target.checked)}
                                             className="accent-[#1C1C1C]"
                                        />
                                        <span>All-day event</span>
                                   </label>

                                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                             <label className="block text-xs font-bold text-[#1C1C1C] mb-1">Location / Platform</label>
                                             <input
                                                  type="text"
                                                  value={formLocation}
                                                  onChange={(e) => setFormLocation(e.target.value)}
                                                  placeholder="Online (Zoom)"
                                                  className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:border-[#F7C600]"
                                             />
                                        </div>
                                        <div>
                                             <label className="block text-xs font-bold text-[#1C1C1C] mb-1">Meeting Link (Optional)</label>
                                             <input
                                                  type="url"
                                                  value={formMeetingUrl}
                                                  onChange={(e) => setFormMeetingUrl(e.target.value)}
                                                  placeholder="https://zoom.us/j/..."
                                                  className="w-full h-10 px-3 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:border-[#F7C600]"
                                             />
                                        </div>
                                   </div>

                                   <div>
                                        <label className="block text-xs font-bold text-[#1C1C1C] mb-1">Description</label>
                                        <textarea
                                             rows={3}
                                             value={formDescription}
                                             onChange={(e) => setFormDescription(e.target.value)}
                                             placeholder="Session agenda, prep notes, or topics covered..."
                                             className="w-full p-3 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:border-[#F7C600]"
                                        />
                                   </div>

                                   <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100">
                                        <button
                                             type="button"
                                             onClick={() => setFormOpen(false)}
                                             className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                                        >
                                             Cancel
                                        </button>
                                        <button
                                             type="submit"
                                             disabled={saving}
                                             className="px-5 py-2 rounded-xl bg-[#F7C600] hover:bg-[#e5b800] text-[#1C1C1C] text-xs font-bold cursor-pointer disabled:opacity-60"
                                        >
                                             {saving ? "Saving..." : editingEventId ? "Save Changes" : "Publish Event"}
                                        </button>
                                   </div>
                              </form>
                         </div>
                    </div>
               )}
          </div>
     );
}
