"use client";

/**
 * SiteSearch — header search trigger + overlay.
 *
 * One small header button opens a modal panel with a plain substring filter
 * over `SITE_SEARCH_INDEX` (~25 entries) — no search library, no backend.
 * Same visible on mobile and desktop (unlike the rest of the header, which
 * splits into a desktop bar vs. a hamburger sheet), since a single icon
 * button costs no space either way and search shouldn't need an extra tap
 * into the menu to reach.
 *
 * Keyboard: "/" or Ctrl/Cmd+K opens it (ignored while typing in another
 * field), Escape closes it, arrow keys + Enter navigate — hand-rolled the
 * same way site-header.tsx's mobile-sheet focus trap is, rather than adding
 * a command-palette dependency.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { trackFunnelEvent } from "@/lib/analytics";
import { announceOverlay, closeWhenOtherOpens } from "@/lib/overlay-bus";
import { SITE_SEARCH_INDEX } from "@/lib/site-search-index";

const placeholder: string = "Search collections, CAD prints, services…";
const noResults: string = "No results found. Ask us on WhatsApp.";
const searchLabel: string = "Search";
const closeLabel: string = "Close";

export function SiteSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const trackedRef = useRef(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return SITE_SEARCH_INDEX.filter(
      (entry) =>
        entry.title.mr.toLowerCase().includes(q) ||
        entry.title.en.toLowerCase().includes(q) ||
        entry.category.mr.toLowerCase().includes(q) ||
        entry.category.en.toLowerCase().includes(q),
    ).slice(0, 8);
  }, [query]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    trackedRef.current = false;
  }, []);

  // The mobile menu opened: close the search (it would sit behind the menu sheet).
  useEffect(() => closeWhenOtherOpens("search", close), [close]);

  /* Global open shortcut. Ignored while the user is typing anywhere else. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (open) return;
      const target = e.target as HTMLElement | null;
      const typing =
        !!target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (typing) return;
      if (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        announceOverlay("search");
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  /* Lock scroll + move focus in while open; hand focus back on close. */
  useEffect(() => {
    if (!open) return;
    // Lock the page scroll on <html>, not <body>: an inline overflow on <body> turns it
    // into a scroll container, which stops the sticky header from sticking.
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousPadding = root.style.paddingRight;
    // Hiding the scrollbar widens the page by its width and reflows the content, which moves
    // the scroll position; padding of the same width keeps everything where it was.
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    // preventScroll: the header is sticky, so without it the page jumps to the top.
    const frame = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
    // Captured now: by the time cleanup runs, the ref may already point
    // elsewhere (or nowhere) if the trigger itself unmounted.
    const trigger = triggerRef.current;
    const dialog = dialogRef.current;
    /* Queried fresh on each Tab rather than cached: the result links change as the user
     * types, and a stale list would trap focus on elements that no longer exist. */
    const focusables = (): HTMLElement[] =>
      dialog
        ? Array.from(
            dialog.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
            ),
          ).filter((el) => el.offsetParent !== null)
        : [];
    // Escape closes the overlay; the cleanup below hands focus back to the search button.
    // Tab / Shift+Tab stay inside the dialog (the same trap as the mobile menu in
    // site-header.tsx): the page behind is covered and scroll-locked, so focus must not leave.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      // Wrap at both ends, and pull focus back in if it has escaped.
      if (e.shiftKey) {
        if (active === first || !dialog?.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog?.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      root.style.overflow = previousOverflow;
      root.style.paddingRight = previousPadding;
      cancelAnimationFrame(frame);
      trigger?.focus({ preventScroll: true });
    };
  }, [open, close]);

  function trackSearchOnce() {
    if (trackedRef.current) return;
    trackedRef.current = true;
    trackFunnelEvent("search_used", { lang: "en", surface: "header-search" });
  }

  function goTo(href: string) {
    router.push(href);
    close();
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          announceOverlay("search");
          setOpen(true);
        }}
        aria-label={searchLabel}
        className="inline-flex size-11 items-center justify-center rounded-lg border border-ivory/35 text-ivory transition hover:border-brand-gold hover:text-brand-gold-light"
      >
        <Search className="size-[18px]" aria-hidden="true" />
      </button>

      {open && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={searchLabel}
          className="fixed inset-0 z-[60] flex items-start justify-center bg-slate-950/40 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={close}
        >
          <div
            className="ps-glass w-full max-w-lg rounded-2xl border border-white/60 p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
              <Search className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                  if (e.target.value.trim()) trackSearchOnce();
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActiveIndex((i) => Math.min(i + 1, results.length - 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActiveIndex((i) => Math.max(i - 1, 0));
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    const entry = results[activeIndex];
                    if (entry) goTo(entry.href);
                  }
                }}
                placeholder={placeholder}
                className="min-h-[48px] w-full bg-transparent text-[15px] font-medium text-slate-900 outline-none placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={close}
                aria-label={closeLabel}
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            {query.trim() !== "" && (
              <ul className="mt-2 max-h-[60vh] overflow-y-auto">
                {results.length === 0 ? (
                  <li className="px-3 py-4 text-center text-[13.5px] text-slate-500">
                    {noResults}
                  </li>
                ) : (
                  results.map((entry, i) => (
                    <li key={entry.href}>
                      <Link
                        href={entry.href}
                        onClick={close}
                        className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 transition ${
                          i === activeIndex ? "bg-brand-cream" : "hover:bg-slate-50"
                        }`}
                      >
                        <span className="text-[14.5px] font-bold text-slate-900">
                          {entry.title.en}
                        </span>
                        <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          {entry.category.en}
                        </span>
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  );
}
