"use client";

/**
 * WallpaperViewer — the design page's large image, clickable to open it full
 * screen with zoom and drag.
 *
 * The page's own <img> is passed in as `children`, so it is still rendered on
 * the server and stays the LCP image. Nothing of the viewer (and no request
 * from it) exists until it is opened. Opening adds one history entry, so the
 * Back button closes the viewer instead of leaving the page.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Maximize, Minimize, Minus, Plus, X, ZoomIn } from "lucide-react";
import { MAX_ZOOM, usePanZoom } from "@/components/wallpapers/use-pan-zoom";

const BUTTON =
  "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border border-ivory/30 bg-forest px-3 text-sm font-black text-ivory transition hover:border-brand-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold disabled:opacity-40 disabled:hover:border-ivory/30";

const noSubscribe = () => () => {};

export function WallpaperViewer({
  designId,
  title,
  src,
  width,
  height,
  alt,
  children,
}: {
  designId: string;
  title: string;
  /** The largest existing preview; the viewer never asks for anything bigger. */
  src: string;
  width: number;
  height: number;
  alt: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const scrollY = useRef(0);
  const closing = useRef(false);
  const { stageRef, pictureRef, percent, zoomIn, zoomOut, reset, handleKey } = usePanZoom(width, height);

  // iPhone Safari has no element full screen: the button is left out there.
  const canFullscreen = useSyncExternalStore(
    noSubscribe,
    () => Boolean(document.fullscreenEnabled),
    () => false,
  );

  const show = () => {
    scrollY.current = window.scrollY;
    window.history.pushState({ ...window.history.state, wallpaperViewer: true }, "");
    closing.current = false;
    setOpen(true);
  };

  /**
   * Every way of closing goes through Back, so history stays in step. Only once:
   * one Esc can raise both `cancel` and `close`, and Back is not immediate.
   */
  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (window.history.state?.wallpaperViewer) window.history.back();
    else setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const node = dialog.current!;
    const button = trigger.current;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    if (!node.open) node.showModal();

    const back = () => setOpen(false);
    const full = () => setFullscreen(Boolean(document.fullscreenElement));
    window.addEventListener("popstate", back);
    document.addEventListener("fullscreenchange", full);
    return () => {
      window.removeEventListener("popstate", back);
      document.removeEventListener("fullscreenchange", full);
      if (document.fullscreenElement) void document.exitFullscreen();
      if (node.open) node.close();
      root.style.overflow = overflow;
      // After the browser's own restoring of the history entry.
      const y = scrollY.current;
      requestAnimationFrame(() => {
        window.scrollTo({ top: y, behavior: "instant" });
        button?.focus({ preventScroll: true });
      });
    };
  }, [open]);

  const toggleFullscreen = () => {
    // A <dialog> itself cannot be made full screen; the box inside it can.
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frame.current?.requestFullscreen();
  };

  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={show}
        aria-label={`View ${title} full screen`}
        aria-haspopup="dialog"
        className="group relative block w-full cursor-zoom-in focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-brand-gold"
      >
        {children}
        <span
          aria-hidden="true"
          className="absolute bottom-3 right-3 inline-flex size-11 items-center justify-center rounded-full bg-forest-deep/85 text-ivory transition group-hover:bg-forest-deep"
        >
          <ZoomIn className="size-5" />
        </span>
      </button>

      {open && (
        <dialog
          ref={dialog}
          aria-label={`${title}, ${designId}: full-screen view`}
          // Esc: close through history. `onClose` covers a browser closing it itself.
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
          onClose={close}
          onKeyDown={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.altKey && handleKey(e.key)) e.preventDefault();
          }}
          className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none border-0 bg-forest-deep p-0 text-ivory backdrop:bg-forest-deep"
        >
          <div ref={frame} className="flex h-full flex-col bg-forest-deep">
            <div className="flex items-center justify-between gap-3 px-3 py-2 sm:px-5">
              <p className="min-w-0">
                <span className="block truncate font-display text-lg leading-tight sm:text-2xl">{title}</span>
                <span className="block font-mono text-[11px] font-bold tracking-[0.16em] text-brand-gold-light">{designId}</span>
              </p>
              <button type="button" onClick={close} className={BUTTON} aria-label="Close full-screen view" autoFocus>
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div ref={stageRef} className="relative min-h-0 flex-1 cursor-grab touch-none select-none overflow-hidden active:cursor-grabbing">
              {/* eslint-disable-next-line @next/next/no-img-element -- the pre-sized 1600 px preview */}
              <img
                ref={pictureRef}
                src={src}
                alt={alt}
                draggable={false}
                className="absolute max-w-none transition-transform duration-150 ease-out motion-reduce:transition-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 px-3 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
              <button type="button" onClick={zoomOut} disabled={percent <= 100} className={BUTTON} aria-label="Zoom out">
                <Minus className="size-5" aria-hidden="true" />
              </button>
              <button type="button" onClick={reset} className={`${BUTTON} min-w-[5.5rem] tabular-nums`} aria-label={`Zoom ${percent}%. Fit to screen`}>
                <span aria-live="polite">{percent}%</span>
              </button>
              <button type="button" onClick={zoomIn} disabled={percent >= MAX_ZOOM * 100} className={BUTTON} aria-label="Zoom in">
                <Plus className="size-5" aria-hidden="true" />
              </button>
              {canFullscreen && (
                <button type="button" onClick={toggleFullscreen} className={BUTTON} aria-label={fullscreen ? "Exit full screen" : "Full screen"}>
                  {fullscreen ? <Minimize className="size-5" aria-hidden="true" /> : <Maximize className="size-5" aria-hidden="true" />}
                </button>
              )}
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
