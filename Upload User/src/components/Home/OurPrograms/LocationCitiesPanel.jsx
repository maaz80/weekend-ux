"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FiArrowUpRight, FiSearch, FiX } from "react-icons/fi";

export default function LocationCitiesPanel({ cities = [], onSelectCity, isMobile = false }) {
     const [query, setQuery] = useState("");

     const filteredCities = useMemo(() => {
          const trimmed = query.trim().toLowerCase();
          if (!trimmed) return cities;
          return cities.filter((city) => city.name.toLowerCase().includes(trimmed));
     }, [cities, query]);

     return (
          <div className={isMobile ? "rounded-xl border border-zinc-200/80 bg-white/80 p-3.5" : "w-full pb-4"}>
               {/* Header + Interactive Search Filter */}
               <div className={`flex flex-col ${isMobile ? "gap-3 mb-3.5" : "sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-4 border-b border-zinc-200/80"}`}>
                    <div>
                         <div className="flex items-center gap-2.5">
                              <h3 className="font-Oswald text-xl md:text-2xl font-medium text-zinc-900 tracking-tight">
                                   UI UX Design By Location
                              </h3>
                              <span className="inline-flex items-center rounded-full bg-official/25 px-2.5 py-0.5 text-xs font-bold text-zinc-900">
                                   {cities.length} {cities.length === 1 ? "City" : "Cities"}
                              </span>
                         </div>
                         <p className="mt-1 text-xs md:text-sm text-zinc-500 font-Barlow">
                              Select a city to explore UI UX Design training in your location.
                         </p>
                    </div>

                    {cities.length > 5 && (
                         <div className="relative w-full sm:w-56 shrink-0">
                              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm pointer-events-none" aria-hidden="true" />
                              <input
                                   type="text"
                                   value={query}
                                   onChange={(e) => setQuery(e.target.value)}
                                   placeholder="Filter cities..."
                                   aria-label="Filter cities"
                                   className="w-full h-9 pl-8 pr-8 rounded-lg bg-white border border-zinc-200 text-xs md:text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-zinc-900 transition-colors"
                              />
                              {query && (
                                   <button
                                        type="button"
                                        onClick={() => setQuery("")}
                                        aria-label="Clear city filter"
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-800 cursor-pointer"
                                   >
                                        <FiX className="text-sm" />
                                   </button>
                              )}
                         </div>
                    )}
               </div>

               {/* Interactive City Name Grid (no images) */}
               {filteredCities.length > 0 ? (
                    <div
                         className={
                              isMobile
                                   ? "grid grid-cols-2 gap-2.5"
                                   : "grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3"
                         }
                    >
                         {filteredCities.map((city) => (
                              <Link
                                   key={city.slug || city.url}
                                   href={city.url}
                                   prefetch={false}
                                   onClick={() => onSelectCity?.()}
                                   className="normal-case group flex items-center justify-between gap-2 rounded-xl bg-white px-4 py-3.5 text-left shadow-[0_1px_3px_rgba(0,0,0,0.06)] transition-[background-color,box-shadow] duration-300 ease-out hover:bg-zinc-900 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-official"
                              >
                                   <span className="flex items-center gap-2.5 min-w-0">
                                        <span
                                             className="h-2 w-2 shrink-0 rounded-full bg-official"
                                             aria-hidden="true"
                                        />
                                        <span className="font-Barlow text-[14px] md:text-[15px] font-semibold text-zinc-900 transition-colors duration-300 ease-out group-hover:text-white truncate">
                                             {city.name}
                                        </span>
                                   </span>
                                   <FiArrowUpRight
                                        className="shrink-0 text-sm text-zinc-400 transition-colors duration-300 ease-out group-hover:text-official"
                                        aria-hidden="true"
                                   />
                              </Link>
                         ))}
                    </div>
               ) : (
                    <div className="rounded-xl border border-dashed border-zinc-300 bg-white/70 py-8 px-4 text-center">
                         <p className="text-sm font-medium text-zinc-600">
                              No cities matched &ldquo;{query}&rdquo;
                         </p>
                         <button
                              type="button"
                              onClick={() => setQuery("")}
                              className="mt-2 inline-flex items-center text-xs font-semibold text-zinc-900 underline underline-offset-4 hover:text-zinc-700 cursor-pointer"
                         >
                              Show all cities
                         </button>
                    </div>
               )}
          </div>
     );
}
