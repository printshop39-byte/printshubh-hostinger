"use client";

/**
 * usePanZoom — zoom and drag for one picture inside a fixed stage.
 *
 * 100% means the whole picture fitted to the stage; it never goes below that,
 * nor above MAX_ZOOM, and the picture's edges can never be dragged inwards past
 * the stage's edges. The position lives in a ref and is written straight to the
 * element, so dragging does not re-render React; only the percentage does.
 */

import { useCallback, useEffect, useRef, useState } from "react";

/** The 1600 px previews go soft beyond twice the fitted size. */
export const MAX_ZOOM = 2;
const STEP = 1.25;
const PAN_STEP = 60;

type Point = { x: number; y: number };

const clampTo = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function usePanZoom(imageWidth: number, imageHeight: number) {
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const picture = useRef<HTMLImageElement | null>(null);
  const view = useRef({ scale: 1, x: 0, y: 0 });
  const [percent, setPercent] = useState(100);

  /** Writes the current view to the picture, keeping it inside its limits. */
  const apply = useCallback(
    (smooth: boolean) => {
      const img = picture.current;
      if (!stage || !img) return;
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const fit = Math.min(W / imageWidth, H / imageHeight);
      const fw = imageWidth * fit;
      const fh = imageHeight * fit;
      const v = view.current;
      const maxX = Math.max(0, (fw * v.scale - W) / 2);
      const maxY = Math.max(0, (fh * v.scale - H) / 2);
      v.x = clampTo(v.x, -maxX, maxX);
      v.y = clampTo(v.y, -maxY, maxY);
      img.style.width = `${fw}px`;
      img.style.height = `${fh}px`;
      img.style.left = `${(W - fw) / 2}px`;
      img.style.top = `${(H - fh) / 2}px`;
      img.style.transitionDuration = smooth ? "" : "0ms";
      img.style.transform = `translate3d(${v.x}px, ${v.y}px, 0) scale(${v.scale})`;
      setPercent(Math.round(v.scale * 100));
    },
    [stage, imageWidth, imageHeight],
  );

  /** A screen position, measured from the middle of the stage. */
  const fromCentre = useCallback(
    (clientX: number, clientY: number): Point => {
      const r = stage!.getBoundingClientRect();
      return { x: clientX - r.left - r.width / 2, y: clientY - r.top - r.height / 2 };
    },
    [stage],
  );

  /** Changes the scale while the picture point under `at` stays where it is. */
  const zoomTo = useCallback(
    (scale: number, at: Point = { x: 0, y: 0 }, smooth = true) => {
      const v = view.current;
      const next = clampTo(scale, 1, MAX_ZOOM);
      const ratio = next / v.scale;
      v.x = at.x - (at.x - v.x) * ratio;
      v.y = at.y - (at.y - v.y) * ratio;
      v.scale = next;
      apply(smooth);
    },
    [apply],
  );

  const zoomIn = useCallback(() => zoomTo(view.current.scale * STEP), [zoomTo]);
  const zoomOut = useCallback(() => zoomTo(view.current.scale / STEP), [zoomTo]);
  const reset = useCallback(() => {
    view.current = { scale: 1, x: 0, y: 0 };
    apply(true);
  }, [apply]);

  /** +, -, 0 and the arrows. Returns true when the key was used. */
  const handleKey = useCallback(
    (key: string) => {
      const pan = (dx: number, dy: number) => {
        view.current.x += dx;
        view.current.y += dy;
        apply(true);
      };
      if (key === "+" || key === "=") zoomIn();
      else if (key === "-" || key === "_") zoomOut();
      else if (key === "0") reset();
      else if (key === "ArrowLeft") pan(PAN_STEP, 0);
      else if (key === "ArrowRight") pan(-PAN_STEP, 0);
      else if (key === "ArrowUp") pan(0, PAN_STEP);
      else if (key === "ArrowDown") pan(0, -PAN_STEP);
      else return false;
      return true;
    },
    [apply, zoomIn, zoomOut, reset],
  );

  // Wheel, drag, pinch and double tap. Native listeners: React's wheel handler
  // is passive and could not stop the page from scrolling or zooming.
  useEffect(() => {
    if (!stage) return;
    view.current = { scale: 1, x: 0, y: 0 };
    const pointers = new Map<number, Point>();
    let down: (Point & { time: number }) | null = null;
    let lastTap: (Point & { time: number }) | null = null;

    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      zoomTo(view.current.scale * Math.exp(-delta * 0.0015), fromCentre(e.clientX, e.clientY), false);
    };
    const pointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      stage.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      down = pointers.size === 1 ? { x: e.clientX, y: e.clientY, time: e.timeStamp } : null;
    };
    const pointerMove = (e: PointerEvent) => {
      const from = pointers.get(e.pointerId);
      if (!from) return;
      const to = { x: e.clientX, y: e.clientY };
      const other = [...pointers].find(([id]) => id !== e.pointerId)?.[1];
      pointers.set(e.pointerId, to);
      const v = view.current;
      if (other) {
        // Pinch: scale by the change in distance, move with the midpoint.
        const before = Math.hypot(from.x - other.x, from.y - other.y);
        const after = Math.hypot(to.x - other.x, to.y - other.y);
        v.x += (to.x - from.x) / 2;
        v.y += (to.y - from.y) / 2;
        const middle = fromCentre((to.x + other.x) / 2, (to.y + other.y) / 2);
        if (before > 0) zoomTo(v.scale * (after / before), middle, false);
      } else {
        v.x += to.x - from.x;
        v.y += to.y - from.y;
        apply(false);
      }
    };
    const pointerUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      const start = down;
      down = null;
      if (!start || e.type !== "pointerup") return;
      if (e.timeStamp - start.time > 300 || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) return;
      const tap = { x: e.clientX, y: e.clientY, time: e.timeStamp };
      if (lastTap && tap.time - lastTap.time < 350 && Math.hypot(tap.x - lastTap.x, tap.y - lastTap.y) < 30) {
        lastTap = null;
        if (view.current.scale > 1) reset();
        else zoomTo(MAX_ZOOM, fromCentre(tap.x, tap.y));
      } else {
        lastTap = tap;
      }
    };

    stage.addEventListener("wheel", wheel, { passive: false });
    stage.addEventListener("pointerdown", pointerDown);
    stage.addEventListener("pointermove", pointerMove);
    stage.addEventListener("pointerup", pointerUp);
    stage.addEventListener("pointercancel", pointerUp);
    // Fires once on observe (first layout) and again on rotate / full screen.
    const resize = new ResizeObserver(() => apply(false));
    resize.observe(stage);
    return () => {
      resize.disconnect();
      stage.removeEventListener("wheel", wheel);
      stage.removeEventListener("pointerdown", pointerDown);
      stage.removeEventListener("pointermove", pointerMove);
      stage.removeEventListener("pointerup", pointerUp);
      stage.removeEventListener("pointercancel", pointerUp);
    };
  }, [stage, apply, zoomTo, reset, fromCentre]);

  return { stageRef: setStage, pictureRef: picture, percent, zoomIn, zoomOut, reset, handleKey };
}
