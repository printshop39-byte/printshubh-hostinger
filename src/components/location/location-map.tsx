"use client";

/**
 * LocationMap — the interactive layer of the /contact route map.
 *
 * The map itself (roads, buildings, labels) is drawn on the server and passed
 * in as `base` and `labels`, so the geometry is not shipped again as
 * JavaScript. This component adds only the route drawing, the car, zoom / pan
 * and Replay.
 *
 * The animation runs once when the map is on screen. Without JavaScript, or
 * with reduced motion, the route is simply drawn with the car at the studio.
 *
 * Zoom never goes below the default view (owner decision: keep the close view).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";

/* The part of the drawing that must always be visible, in map units. A wider
 * or taller container shows more surroundings around it. */
const FOCUS = { x: 660, y: 170, w: 860, h: 570 };
const MAX_ZOOM = 2.5;
const DRAW_MS = 3200;

const BUTTON =
  "grid size-11 place-items-center rounded-lg border border-[#B89052]/60 bg-[#0d1c33]/90 text-[#F6F1EA] transition hover:bg-[#183153] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F1EA] disabled:opacity-40";

export function LocationMap({
  base,
  labels,
  route,
  initialCar,
  park,
  description,
}: {
  base: React.ReactNode;
  labels: React.ReactNode;
  route: string;
  initialCar: string;
  /** The car stops this far short of the end of the route. */
  park: number;
  description: string;
}) {
  const [view, setView] = useState({ zoom: 1, x: 0, y: 0 });
  const boxRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<SVGPathElement>(null);
  const drawnRef = useRef<SVGGElement>(null);
  const carRef = useRef<SVGGElement>(null);
  const frame = useRef(0);
  const drag = useRef<{ x: number; y: number } | null>(null);

  const play = useCallback(() => {
    const path = measureRef.current;
    const drawn = drawnRef.current;
    const car = carRef.current;
    if (!path || !drawn || !car) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(frame.current);

    const length = path.getTotalLength();
    let start = 0;
    const paint = (progress: number) => {
      drawn.style.strokeDashoffset = String(1 - progress);
      const at = Math.min(progress * length, length - park);
      const p = path.getPointAtLength(at);
      const next = path.getPointAtLength(at + 4);
      const angle = (Math.atan2(next.y - p.y, next.x - p.x) * 180) / Math.PI;
      car.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${angle})`);
    };
    drawn.style.strokeDasharray = "1";
    paint(0);
    const step = (now: number) => {
      start ||= now;
      const t = Math.min((now - start) / DRAW_MS, 1);
      paint(t * t * (3 - 2 * t)); // ease in and out
      if (t < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [park]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        play();
      },
      { threshold: 0.5 },
    );
    observer.observe(box);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [play]);

  /* Keep the view inside the default area. */
  const clamp = (zoom: number, x: number, y: number) => {
    const z = Math.min(MAX_ZOOM, Math.max(1, zoom));
    const mx = (FOCUS.w - FOCUS.w / z) / 2;
    const my = (FOCUS.h - FOCUS.h / z) / 2;
    return { zoom: z, x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) };
  };
  const zoomBy = (factor: number) => setView((v) => clamp(v.zoom * factor, v.x, v.y));
  const panBy = (dx: number, dy: number) => setView((v) => clamp(v.zoom, v.x + dx, v.y + dy));

  const w = FOCUS.w / view.zoom;
  const h = FOCUS.h / view.zoom;
  const viewBox = `${FOCUS.x + (FOCUS.w - w) / 2 + view.x} ${FOCUS.y + (FOCUS.h - h) / 2 + view.y} ${w} ${h}`;
  const zoomed = view.zoom > 1;

  return (
    <div
      ref={boxRef}
      role="group"
      aria-label="Route map. Plus and minus keys zoom, arrow keys move the map when zoomed."
      tabIndex={0}
      className={`relative h-full w-full overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#F6F1EA] ${zoomed ? "cursor-grab touch-none" : "touch-pan-y"}`}
      onKeyDown={(e) => {
        const moves: Record<string, [number, number]> = {
          ArrowLeft: [-40, 0],
          ArrowRight: [40, 0],
          ArrowUp: [0, -40],
          ArrowDown: [0, 40],
        };
        if (e.key === "+" || e.key === "=") zoomBy(1.3);
        else if (e.key === "-") zoomBy(1 / 1.3);
        else if (e.key === "0") setView({ zoom: 1, x: 0, y: 0 });
        else if (zoomed && moves[e.key]) panBy(...moves[e.key]);
        else return;
        e.preventDefault();
      }}
      onPointerDown={(e) => {
        if (!zoomed || (e.target as Element).closest("button, a")) return;
        drag.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const unit = w / e.currentTarget.clientWidth;
        panBy((drag.current.x - e.clientX) * unit, (drag.current.y - e.clientY) * unit);
        drag.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
    >
      <svg
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={description}
        className="absolute inset-0 h-full w-full select-none"
      >
        {base}
        <path ref={measureRef} d={route} fill="none" />
        <g ref={drawnRef} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={route} pathLength={1} stroke="#2f9bff" strokeWidth={24} opacity={0.22} />
          <path d={route} pathLength={1} stroke="#2f9bff" strokeWidth={10} />
          <path d={route} pathLength={1} stroke="#bfe2ff" strokeWidth={3} />
        </g>
        <g ref={carRef} data-car="" transform={initialCar} aria-hidden="true">
          <rect x={-27} y={-9} width={56} height={30} rx={11} fill="#020814" opacity={0.45} />
          <rect x={-29} y={-15} width={58} height={30} rx={11} fill="#9b7a42" />
          <rect x={-29} y={-19} width={58} height={30} rx={11} fill="#e8d3a8" />
          <rect x={-13} y={-17} width={28} height={24} rx={7} fill="#F6F1EA" />
          <path d="M9-15 17-12V3L9 6ZM-9-15-15-12V3L-9 6Z" fill="#183153" />
          <circle cx={27} cy={-13} r={3} fill="#fff" />
          <circle cx={27} cy={5} r={3} fill="#fff" />
        </g>
        {labels}
      </svg>

      <div className="absolute right-3 top-3 flex flex-col gap-2">
        <button type="button" className={BUTTON} aria-label="Zoom in" onClick={() => zoomBy(1.3)} disabled={view.zoom >= MAX_ZOOM}>
          <Plus className="size-5" aria-hidden="true" />
        </button>
        <button type="button" className={BUTTON} aria-label="Zoom out" onClick={() => zoomBy(1 / 1.3)} disabled={!zoomed}>
          <Minus className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={BUTTON}
          aria-label="Replay route animation"
          onClick={() => {
            setView({ zoom: 1, x: 0, y: 0 });
            play();
          }}
        >
          <RotateCcw className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
