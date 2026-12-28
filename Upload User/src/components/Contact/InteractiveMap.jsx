"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FiArrowUpRight, FiCrosshair, FiMapPin, FiMinus, FiPlus } from "react-icons/fi";

const TILE_SIZE = 256;
const DEFAULT_COORDS = { lat: 28.6279, lng: 77.1419 }; // Naraina Vihar, New Delhi

function clampLat(lat) {
     return Math.max(-85.0511, Math.min(85.0511, lat));
}

function normalizeLng(lng) {
     let res = lng;
     while (res > 180) res -= 360;
     while (res < -180) res += 360;
     return res;
}

function latLngToWorldPx(lat, lng, zoom) {
     const scale = TILE_SIZE * Math.pow(2, zoom);
     const clamped = clampLat(lat);
     const sinLat = Math.sin((clamped * Math.PI) / 180);
     const x = ((lng + 180) / 360) * scale;
     const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
     return { x, y };
}

function worldPxToLatLng(px, py, zoom) {
     const scale = TILE_SIZE * Math.pow(2, zoom);
     const lng = normalizeLng((px / scale) * 360 - 180);
     const n = Math.PI - (2 * Math.PI * py) / scale;
     const lat = clampLat((180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))));
     return {
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
     };
}

export default function InteractiveMap({
     latitude,
     longitude,
     address = "",
     markerTitle = "Our Classroom",
     directionsHref = "https://www.google.com/maps",
}) {
     const hasExplicitCoords =
          latitude !== undefined &&
          latitude !== null &&
          latitude !== "" &&
          longitude !== undefined &&
          longitude !== null &&
          longitude !== "" &&
          Number.isFinite(Number(latitude)) &&
          Number.isFinite(Number(longitude));

     const [geocodedCoords, setGeocodedCoords] = useState(null);
     const [zoom, setZoom] = useState(16);
     const [viewportSize, setViewportSize] = useState({ width: 360, height: 300 });
     const [panOffset, setPanOffset] = useState(null); // { key, lat, lng }
     const [showPinTooltip, setShowPinTooltip] = useState(true);

     const containerRef = useRef(null);
     const dragRef = useRef(null);

     // If admin only entered an address without picking map coords, geocode it once client-side
     useEffect(() => {
          if (hasExplicitCoords || !address?.trim()) return;
          let cancelled = false;
          const cleanAddress = address.replace(/\s+/g, " ").trim();
          fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(cleanAddress)}`)
               .then((res) => (res.ok ? res.json() : []))
               .then((results) => {
                    if (!cancelled && Array.isArray(results) && results[0]) {
                         const lat = Number(results[0].lat);
                         const lng = Number(results[0].lon);
                         if (Number.isFinite(lat) && Number.isFinite(lng)) {
                              setGeocodedCoords({ lat, lng });
                         }
                    }
               })
               .catch(() => {});
          return () => {
               cancelled = true;
          };
     }, [hasExplicitCoords, address]);

     useEffect(() => {
          const el = containerRef.current;
          if (!el) return;
          const updateSize = () => {
               const rect = el.getBoundingClientRect();
               if (rect.width > 0 && rect.height > 0) {
                    setViewportSize({ width: rect.width, height: rect.height });
               }
          };
          updateSize();
          const observer = new ResizeObserver(updateSize);
          observer.observe(el);
          return () => observer.disconnect();
     }, []);

     const pinCoords = useMemo(() => {
          if (hasExplicitCoords) {
               return { lat: Number(latitude), lng: Number(longitude) };
          }
          return geocodedCoords || DEFAULT_COORDS;
     }, [hasExplicitCoords, latitude, longitude, geocodedCoords]);

     const pinKey = `${pinCoords.lat},${pinCoords.lng}`;

     // On desktop (>=768px), shift the camera left so the pin sits cleanly beside the left floating card
     const defaultCameraCenter = useMemo(() => {
          if (viewportSize.width < 768) return pinCoords;
          const pinWorld = latLngToWorldPx(pinCoords.lat, pinCoords.lng, zoom);
          const desktopCardShiftPx = viewportSize.width >= 1024 ? 190 : 150;
          return worldPxToLatLng(pinWorld.x - desktopCardShiftPx, pinWorld.y, zoom);
     }, [pinCoords, zoom, viewportSize.width]);

     const viewCenter = useMemo(() => {
          if (panOffset && panOffset.key === pinKey) {
               return { lat: panOffset.lat, lng: panOffset.lng };
          }
          return defaultCameraCenter;
     }, [panOffset, pinKey, defaultCameraCenter]);

     const centerWorld = useMemo(
          () => latLngToWorldPx(viewCenter.lat, viewCenter.lng, zoom),
          [viewCenter, zoom]
     );

     const tiles = useMemo(() => {
          const maxTile = Math.pow(2, zoom);
          const halfW = viewportSize.width / 2;
          const halfH = viewportSize.height / 2;
          const startTileX = Math.floor((centerWorld.x - halfW) / TILE_SIZE);
          const endTileX = Math.floor((centerWorld.x + halfW) / TILE_SIZE);
          const startTileY = Math.max(0, Math.floor((centerWorld.y - halfH) / TILE_SIZE));
          const endTileY = Math.min(maxTile - 1, Math.floor((centerWorld.y + halfH) / TILE_SIZE));

          const list = [];
          for (let ty = startTileY; ty <= endTileY; ty++) {
               for (let tx = startTileX; tx <= endTileX; tx++) {
                    const wrappedX = ((tx % maxTile) + maxTile) % maxTile;
                    list.push({
                         key: `${zoom}-${tx}-${ty}`,
                         src: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`,
                         left: tx * TILE_SIZE - (centerWorld.x - halfW),
                         top: ty * TILE_SIZE - (centerWorld.y - halfH),
                    });
               }
          }
          return list;
     }, [centerWorld, viewportSize, zoom]);

     const pinPosition = useMemo(() => {
          const pinWorld = latLngToWorldPx(pinCoords.lat, pinCoords.lng, zoom);
          return {
               left: pinWorld.x - (centerWorld.x - viewportSize.width / 2),
               top: pinWorld.y - (centerWorld.y - viewportSize.height / 2),
          };
     }, [pinCoords, centerWorld, viewportSize, zoom]);

     const handlePointerDown = (e) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          dragRef.current = {
               startX: e.clientX,
               startY: e.clientY,
               startWorldX: centerWorld.x,
               startWorldY: centerWorld.y,
          };
     };

     const handlePointerMove = (e) => {
          const drag = dragRef.current;
          if (!drag) return;
          const dx = e.clientX - drag.startX;
          const dy = e.clientY - drag.startY;
          const next = worldPxToLatLng(drag.startWorldX - dx, drag.startWorldY - dy, zoom);
          setPanOffset({ key: pinKey, ...next });
     };

     const handlePointerUp = () => {
          dragRef.current = null;
     };

     return (
          <div
               ref={containerRef}
               onPointerDown={handlePointerDown}
               onPointerMove={handlePointerMove}
               onPointerUp={handlePointerUp}
               onPointerCancel={handlePointerUp}
               className="relative w-full h-full overflow-hidden bg-[#E9ECEF] select-none touch-none cursor-grab active:cursor-grabbing"
          >
               {/* Map Tiles */}
               {tiles.map((tile) => (
                    <img
                         key={tile.key}
                         src={tile.src}
                         alt=""
                         draggable={false}
                         style={{
                              position: "absolute",
                              width: TILE_SIZE,
                              height: TILE_SIZE,
                              left: tile.left,
                              top: tile.top,
                         }}
                         className="pointer-events-none max-w-none"
                    />
               ))}

               {/* Branded Location Pin Marker */}
               <div
                    style={{ left: pinPosition.left, top: pinPosition.top }}
                    onPointerDown={(e) => e.stopPropagation()}
                    className="absolute -translate-x-1/2 -translate-y-full z-10 flex flex-col items-center"
               >
                    {showPinTooltip && markerTitle && (
                         <a
                              href={directionsHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="normal-case mb-2 inline-flex items-center gap-1.5 rounded-lg bg-[#1C1C1C] px-3 py-1.5 text-xs font-bold text-white shadow-lg hover:bg-official hover:text-[#1C1C1C] transition-colors whitespace-nowrap"
                         >
                              <span>{markerTitle}</span>
                              <FiArrowUpRight size={13} aria-hidden="true" />
                         </a>
                    )}

                    <button
                         type="button"
                         onClick={() => setShowPinTooltip((prev) => !prev)}
                         aria-label={markerTitle ? `Toggle ${markerTitle} label` : "Location pin"}
                         className="relative flex flex-col items-center cursor-pointer group focus:outline-none"
                    >
                         <span className="absolute top-1 w-9 h-9 rounded-full bg-official/45 animate-ping pointer-events-none" />
                         <span className="relative w-10 h-10 rounded-full bg-[#1C1C1C] border-[2.5px] border-official text-official flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform">
                              <FiMapPin size={18} />
                         </span>
                         <span className="w-2.5 h-2.5 bg-[#1C1C1C] rotate-45 -mt-2 border-r border-b border-official shadow-sm" />
                    </button>
               </div>

               {/* Top-Right Zoom & Re-Center Controls */}
               <div
                    onPointerDown={(e) => e.stopPropagation()}
                    className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex flex-col gap-1.5"
               >
                    <button
                         type="button"
                         onClick={() => setZoom((z) => Math.min(18, z + 1))}
                         aria-label="Zoom in map"
                         className="w-9 h-9 rounded-lg bg-white/95 hover:bg-official text-[#1C1C1C] shadow-md border border-black/10 flex items-center justify-center cursor-pointer transition-colors"
                    >
                         <FiPlus size={16} />
                    </button>
                    <button
                         type="button"
                         onClick={() => setZoom((z) => Math.max(4, z - 1))}
                         aria-label="Zoom out map"
                         className="w-9 h-9 rounded-lg bg-white/95 hover:bg-official text-[#1C1C1C] shadow-md border border-black/10 flex items-center justify-center cursor-pointer transition-colors"
                    >
                         <FiMinus size={16} />
                    </button>
                    <button
                         type="button"
                         onClick={() => {
                              setPanOffset(null);
                              setZoom(16);
                         }}
                         aria-label="Center map on location"
                         className="w-9 h-9 rounded-lg bg-white/95 hover:bg-official text-[#1C1C1C] shadow-md border border-black/10 flex items-center justify-center cursor-pointer transition-colors"
                    >
                         <FiCrosshair size={16} />
                    </button>
               </div>

               {/* Bottom-Right Google Maps Button & OSM Credit */}
               <div
                    onPointerDown={(e) => e.stopPropagation()}
                    className="absolute bottom-3 right-3 z-20 flex items-center gap-2"
               >
                    <a
                         href={directionsHref}
                         target="_blank"
                         rel="noopener noreferrer"
                         className="normal-case inline-flex items-center gap-1.5 rounded-lg bg-white/95 hover:bg-official text-[#1C1C1C] px-3 py-1.5 text-xs font-semibold shadow-md border border-black/10 transition-colors"
                    >
                         <span>Open in Google Maps</span>
                         <FiArrowUpRight size={13} aria-hidden="true" />
                    </a>
                    <span className="hidden sm:inline-block px-2 py-1 rounded bg-white/85 text-[10px] text-neutral-600 shadow-xs">
                         © OpenStreetMap
                    </span>
               </div>
          </div>
     );
}
