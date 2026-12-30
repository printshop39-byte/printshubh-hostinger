"use client";

/**
 * SiteHeader — sticky top bar used on every route (homepage, service page
 * shells, legal page shell).
 *
 * Structure: brand wordmark · primary nav · search · WhatsApp CTA. (There is no
 * language toggle: the public site is English-only.)
 *
 * "Collections" opens a panel listing every collection (lib/collections.ts). The
 * panel is always in the HTML, only invisible while closed, so its links are
 * crawlable and it costs no extra request. See DESIGN_SYSTEM.md.
 *
 * The nav is split into `primary` and `more`:
 *   - primary  : Home, Collections, Wallpapers, About, Contact. The desktop bar
 *                (1024px up) shows them without Home; the logo goes home.
 *   - more     : the counter services, FAQ and support. In the mobile menu and
 *                the footer; the three services are also in the collections panel.
 *
 * Scroll behaviour: past ~12px the bar loses a little height, gains a blur
 * and a stronger border. It is a CSS transition on a boolean, not a
 * scroll-linked animation, so it costs one class swap and no rAF loop.
 */

import Link from "next/link";
import { HashLink } from "@/components/hash-link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, MessageCircle, X } from "lucide-react";
import { COLLECTIONS } from "@/lib/collections";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackWhatsAppLead } from "@/components/meta-pixel";
import { SiteSearch } from "@/components/site-search";
import { announceOverlay, closeWhenOtherOpens } from "@/lib/overlay-bus";

interface NavItem {
  label: string;
  href: string;
}

/* Shown in the desktop bar AND in the mobile sheet, in this order. The entry
 * with `panel` opens the collections list instead of navigating. `match` is the
 * path prefix that marks the entry as the current section. */
const primary: (NavItem & { panel?: boolean; match?: string })[] = [
  { label: "Home", href: "/" },
  { label: "Collections", href: "/#collections", panel: true, match: "/collections/" },
  { label: "Wallpapers", href: "/wallpapers", match: "/wallpapers" },
  { label: "About", href: "/about", match: "/about" },
  { label: "Contact", href: "/contact", match: "/contact" },
];

/* Mobile sheet only — the pages that used to sit in the desktop bar and
 * must stay one tap away. Also linked from the footer on every page. */
const more: NavItem[] = [
  { label: "Printing & Xerox", href: "/printing-xerox" },
  { label: "Photo", href: "/photo-services" },
  { label: "Online Services", href: "/digital-services" },
  { label: "FAQ", href: "/faq" },
  { label: "Support", href: "/support" },
];

const waCta: string = "WhatsApp us";
const waMessage: string = "Hello PrintShubh, I would like to ask about a service.";
const menuLabel: string = "Menu";
const moreLabel: string = "More";

const desktopLink =
  "relative inline-flex min-h-[44px] items-center gap-1 text-[14px] font-semibold transition after:absolute after:bottom-2.5 after:left-0 after:h-[2px] after:bg-brand-gold after:transition-all after:duration-300 hover:text-brand-gold hover:after:w-full motion-reduce:after:transition-none";
const sheetLink =
  "flex min-h-[56px] items-center font-display text-[19px] font-normal text-ivory transition active:text-brand-gold";
const linkState = (active: boolean) => (active ? "text-brand-gold after:w-full" : "text-ivory after:w-0");

/* Desktop list of the collections, with the design catalogue beside it. */
function CollectionsPanel({
  open,
  pathname,
  onNavigate,
}: {
  open: boolean;
  pathname: string | null;
  onNavigate: () => void;
}) {
  return (
    <div
      id="collections-panel"
      className={`absolute inset-x-4 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-b-2xl border border-t-0 border-brand-gold/40 bg-forest-deep shadow-[var(--shadow-panel)] transition-[opacity,transform,visibility] duration-300 ease-[var(--ease-luxury)] motion-reduce:transition-none sm:inset-x-8 ${
        open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
      }`}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_17rem] gap-8 p-6">
        <ul className="grid grid-cols-2 content-start gap-x-6 gap-y-1">
          {COLLECTIONS.map((c) => {
            const href = `/collections/${c.slug}`;
            const current = pathname === href;
            return (
              <li key={c.slug}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={current ? "page" : undefined}
                  className="group block rounded-lg border border-transparent px-3 py-2.5 transition hover:border-brand-gold/40 hover:bg-forest"
                >
                  <span
                    className={`block font-display text-[18px] group-hover:text-brand-gold ${current ? "text-brand-gold" : "text-ivory"}`}
                  >
                    {c.shortTitle.en}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-ivory/70">{c.tagline.en}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-col rounded-xl border border-brand-gold/30 bg-forest p-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-brand-gold">Design catalogue</p>
          <p className="mt-2 text-[14px] leading-relaxed text-ivory/80">
            Browse wallpaper designs by style, then ask for your wall size.
          </p>
          <Link href="/wallpapers" onClick={onNavigate} className="btn btn-primary mt-4">
            Browse designs
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <HashLink
            href="/#collections"
            onClick={onNavigate}
            className="mt-2 inline-flex min-h-[44px] items-center text-[13.5px] font-semibold text-ivory hover:text-brand-gold"
          >
            All collections
          </HashLink>
          <p className="mt-auto border-t border-ivory/15 pt-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-brand-gold">
            At the counter
          </p>
          <ul className="mt-1">
            {more.slice(0, 3).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className="flex min-h-[32px] items-center text-[13.5px] text-ivory/85 hover:text-brand-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // The dialog itself and the control that opens it — both needed by the
  // focus trap below.
  const sheetRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  /* The collections panel remembers the path it was opened on, so it is closed
   * on any other page without an effect. */
  const pathname = usePathname();
  const [panelPath, setPanelPath] = useState<string | null>(null);
  const panelOpen = panelPath !== null && panelPath === pathname;
  const panelRef = useRef<HTMLDivElement>(null);
  const panelToggleRef = useRef<HTMLButtonElement>(null);
  const closePanel = () => setPanelPath(null);
  // Forget it once the path changes, so Back/Forward does not bring the panel back.
  if (panelPath !== null && panelPath !== pathname) setPanelPath(null);

  useEffect(() => {
    if (!panelOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPanelPath(null);
      panelToggleRef.current?.focus({ preventScroll: true });
    };
    const onPointer = (e: PointerEvent) => {
      if (!panelRef.current?.contains(e.target as Node)) setPanelPath(null);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [panelOpen]);

  /* Compact-on-scroll. Passive listener + a boolean means we touch the DOM
   * only on the two frames where the state actually flips. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The search overlay opened (button, "/" or Ctrl+K): close the menu so only one is ever open.
  useEffect(
    () =>
      closeWhenOtherOpens("menu", () => {
        setOpen(false);
        setPanelPath(null);
      }),
    [],
  );

  /* The open sheet is a modal dialog, so it has to behave like one:
   *
   *   - the page behind it must not scroll,
   *   - Escape must close it,
   *   - focus must MOVE INTO it on open and stay inside while it is open,
   *   - focus must return to the trigger on close.
   *
   * The focus trap is the part that is easy to skip and expensive to omit.
   * Without it a keyboard or screen-reader user tabs straight out of the
   * sheet into the page underneath — which is both visually covered and
   * (because of the scroll lock) impossible to scroll to. */
  useEffect(() => {
    if (!open) return;

    /* Lock the page scroll on <html>, not <body>: an inline overflow on <body>
     * turns it back into a scroll container, which stops the sticky header from
     * sticking and makes the page jump while the sheet is open. */
    const root = document.documentElement;
    const previous = root.style.overflow;
    const previousPadding = root.style.paddingRight;
    // Hiding the scrollbar reflows the page and moves the scroll position (tablet and small
    // desktop widths); padding of the same width keeps everything where it was.
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;

    const sheet = sheetRef.current;
    // Captured now, not read in cleanup: by the time cleanup runs the ref
    // may already point elsewhere (or nowhere).
    const trigger = toggleRef.current;

    /* Queried fresh on each Tab rather than cached: a stale list would trap
     * focus on elements that no longer exist. */
    const focusables = (): HTMLElement[] =>
      sheet
        ? Array.from(
            sheet.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
            ),
          ).filter((el) => el.offsetParent !== null)
        : [];

    // Move focus into the sheet so the next Tab continues inside it. preventScroll:
    // the header is sticky now, so without it the page would jump to the top.
    focusables()[0]?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;

      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      // Wrap at both ends, and pull focus back in if it has escaped
      // (which can happen when the sheet re-renders mid-interaction).
      if (e.shiftKey) {
        if (active === first || !sheet?.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !sheet?.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previous;
      root.style.paddingRight = previousPadding;
      window.removeEventListener("keydown", onKey);
      // Hand focus back to the control that opened the sheet, so the user
      // resumes from where they were rather than at the top of the document.
      trigger?.focus({ preventScroll: true });
    };
  }, [open]);

  const waHref = buildWhatsAppUrl({ message: waMessage, campaign: "header" });

  return (
    <header
      data-site-chrome=""
      data-surface="dark"
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? // backdrop-filter makes the header the containing block of the position:fixed
            // menu sheet inside it (the sheet would shrink to the header), so it is dropped
            // while the menu is open.
            `border-brand-gold/60 bg-forest/95 shadow-[0_6px_24px_rgba(10,43,33,0.35)]${open ? "" : " backdrop-blur-xl"}`
          : "border-brand-gold/35 bg-forest"
      }`}
    >
      <div
        className={`relative z-10 mx-auto flex max-w-7xl items-center justify-between gap-2 bg-inherit px-4 transition-all duration-300 sm:gap-3 sm:px-8 ${
          scrolled ? "h-14" : "h-[68px]"
        }`}
      >
        {/* Brand */}
        <Link
          href="/"
          className="flex min-h-[44px] min-w-0 items-center gap-2 sm:gap-2.5"
          onClick={() => setOpen(false)}
        >
          {/* Official PRINTSHUBH logo: the supplied emblem and wordmark on the brand
              green, pre-rendered at 1x / 2x / 3x so it stays sharp on every
              screen. Its width/height attributes reserve the exact space (no
              layout shift); the height classes only scale it uniformly. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- fixed brand asset with three pre-rendered densities */}
          <img
            src="/brand/header-lockup.png"
            srcSet="/brand/header-lockup.png 1x, /brand/header-lockup@2x.png 2x, /brand/header-lockup@3x.png 3x"
            width={237}
            height={44}
            alt="PRINTSHUBH"
            decoding="async"
            className="h-10 w-auto max-w-none shrink-0 max-[370px]:h-9 max-[340px]:h-8 max-[310px]:h-7 sm:h-11"
          />
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex xl:gap-8">
          {primary.slice(1).map((item) => {
            const active = item.match ? pathname?.startsWith(item.match) === true : false;
            if (!item.panel) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`${desktopLink} ${linkState(active)}`}
                >
                  {item.label}
                </Link>
              );
            }
            return (
              <div
                key={item.href}
                ref={panelRef}
                onBlur={(e) => {
                  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) closePanel();
                }}
              >
                <button
                  ref={panelToggleRef}
                  type="button"
                  aria-expanded={panelOpen}
                  aria-controls="collections-panel"
                  onClick={() => {
                    if (panelOpen) return closePanel();
                    announceOverlay("menu");
                    setPanelPath(pathname);
                  }}
                  className={`${desktopLink} ${linkState(active || panelOpen)}`}
                >
                  {item.label}
                  <ChevronDown
                    className={`size-4 transition-transform motion-reduce:transition-none ${panelOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>
                <CollectionsPanel open={panelOpen} pathname={pathname} onNavigate={closePanel} />
              </div>
            );
          })}
        </nav>

        {/* Right cluster */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <SiteSearch />

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppLead()}
            className="btn btn-primary hidden h-11 px-4 text-[13.5px] lg:inline-flex"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            {waCta}
          </a>

          <button
            ref={toggleRef}
            type="button"
            onClick={() => {
              const next = !open;
              setOpen(next);
              if (next) announceOverlay("menu");
            }}
            aria-label={menuLabel}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="inline-flex size-11 items-center justify-center rounded-lg border border-ivory/35 text-ivory transition hover:border-brand-gold hover:text-brand-gold lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / tablet sheet — full height below the bar, own scroll.
          A modal dialog: role + aria-modal tell assistive tech the rest of
          the page is inert, and the effect above enforces that for real by
          trapping focus inside. */}
      {open && (
        <div
          ref={sheetRef}
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label={menuLabel}
          className={`fixed inset-x-0 bottom-0 z-40 overflow-y-auto border-t border-brand-gold/40 bg-forest px-5 pb-28 pt-5 sm:px-8 lg:hidden ${
            // Starts flush under the bar, whichever height the bar is at.
            scrolled ? "top-14" : "top-[68px]"
          }`}
        >
        <nav aria-label={menuLabel}>
          <ul className="flex flex-col">
            {primary.map((item) => (
              <li key={item.href}>
                {item.panel ? (
                  <details className="group border-b border-ivory/15">
                    <summary className={`${sheetLink} cursor-pointer list-none justify-between [&::-webkit-details-marker]:hidden`}>
                      {item.label}
                      <ChevronDown
                        className="size-5 text-brand-gold transition-transform group-open:rotate-180 motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    </summary>
                    <ul className="pb-3">
                      {COLLECTIONS.map((c) => (
                        <li key={c.slug}>
                          <Link
                            href={`/collections/${c.slug}`}
                            onClick={() => setOpen(false)}
                            className="flex min-h-[44px] items-center pl-3 text-[15px] font-medium text-ivory/85 transition active:text-brand-gold"
                          >
                            {c.shortTitle.en}
                          </Link>
                        </li>
                      ))}
                      <li>
                        <HashLink
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="flex min-h-[44px] items-center gap-2 pl-3 text-[14px] font-semibold text-brand-gold"
                        >
                          All collections
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </HashLink>
                      </li>
                    </ul>
                  </details>
                ) : (
                  <HashLink
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={`${sheetLink} border-b border-ivory/15`}
                  >
                    {item.label}
                  </HashLink>
                )}
              </li>
            ))}
          </ul>

          <p className="mt-7 text-[12px] font-semibold uppercase tracking-[0.18em] text-brand-gold">
            {moreLabel}
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {more.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-ivory/30 px-4 text-[14px] font-medium text-ivory transition active:border-brand-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackWhatsAppLead();
              setOpen(false);
            }}
            className="btn btn-primary btn-lg mt-8 w-full"
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            {waCta}
          </a>
        </nav>
        </div>
      )}
    </header>
  );
}
