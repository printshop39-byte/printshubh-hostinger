"use client";

/**
 * ShopHero — the first screen: who PRINTSHUBH is and what to do next.
 *
 * Premium Print & Visual Studio, in type. No photograph is used because none
 * of the studio's own work has been photographed yet (see collections.ts and
 * shop-profile.ts: no stock images, no fabricated samples). The composition
 * is typographic: a large H1, one line of promise, two actions (one for
 * interiors, one for CAD plans), and three plain facts.
 *
 * COLLAGE SLOT. The homepage may pass a `collage` (a server-rendered set of
 * real, published wallpaper DESIGN PREVIEWS, see hero-collage.tsx). These are
 * previews from the catalogue, never photographs of finished work, and the
 * collage says so. With a collage the hero is a full-width split: the text on
 * the left and the wallpaper "wall" filling the right (below the buttons on
 * phones and tablets), with the three facts as a strip underneath; without one,
 * the original layout is used unchanged.
 *
 * Every fact is checked against something real:
 *   - "1996": the Google Business Profile opening date (ESTABLISHED).
 *   - "07":   the number of collections in collections.ts (COLLECTIONS).
 *   - "CAD":  AutoCAD architectural and structural plan printing, as stated
 *             by the owner.
 *
 * The H1 text ("Premium Print & Visual Studio.") is unchanged on purpose: it
 * is the page's existing on-page heading and part of its SEO.
 *
 * Nothing here waits for an animation. `.ps-enter` is a lift only (no
 * opacity), so the text is readable from the first paint. The `.cine-*`
 * classes are scroll-driven CSS (globals.css).
 */

import { HashLink } from "@/components/hash-link";
import { ArrowRight, Ruler } from "lucide-react";
import { trackFunnelEvent } from "@/lib/analytics";
import { COLLECTIONS } from "@/lib/collections";
import { ESTABLISHED } from "@/lib/shop-profile";

type Fact = { kicker: string; value: string; note: string };

const copy: {
  eyebrow: string;
  headlineStart: string;
  headlineAccent: string;
  tagline: string;
  support: string;
  primary: string;
  secondary: string;
  facts: Fact[];
} = {
  eyebrow: "PRINTSHUBH · Kolhapur",
  headlineStart: "Premium Print",
  headlineAccent: "& Visual Studio.",
  tagline: "Your walls. Your plans. Printed large.",
  support:
    "Wallpaper, canvas, wall art, vinyl and more for interiors — and AutoCAD architectural and structural plans, printed large.",
  primary: "Explore Wallpapers & Art",
  secondary: "Print AutoCAD Plans",
  facts: [
    { kicker: "Since", value: ESTABLISHED.slice(0, 4), note: "Shahupuri, Kolhapur" },
    { kicker: "Collections", value: String(COLLECTIONS.length).padStart(2, "0"), note: "each in your size" },
    { kicker: "CAD prints", value: "CAD", note: "AutoCAD plans" },
  ],
};

const PRIMARY =
  "ps-enter inline-flex whitespace-nowrap min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-forest px-6 text-base font-black text-white transition hover:bg-forest-deep sm:w-auto motion-reduce:transform-none";
const SECONDARY =
  "ps-enter inline-flex whitespace-nowrap min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-forest px-6 text-base font-black text-ink transition hover:bg-forest/5 sm:w-auto motion-reduce:transform-none";

export function ShopHero({ collage }: { collage?: React.ReactNode }) {
  const tx = copy;
  const hasCollage = Boolean(collage);

  const track = (key: "collections" | "cad") => {
    trackFunnelEvent("hero_intent_click", {
      lang: "en",
      surface: "hero-s1",
      service_key: key,
    });
  };

  const text = (
        <div>
          <p className="ps-enter flex items-center gap-3 text-[12px] font-black uppercase tracking-[0.2em] text-gold-ink">
            <span aria-hidden="true" className="h-px w-8 bg-brand-gold" />
            {tx.eyebrow}
          </p>

          <h1
            className="ps-enter mt-5 max-w-3xl text-[clamp(2.25rem,10.5vw,4.4rem)] font-black leading-[1.05] tracking-[-0.035em] lg:text-[clamp(2.75rem,4.2vw,4.4rem)]"
            style={{ "--ps-delay": "60ms" } as React.CSSProperties}
          >
            {tx.headlineStart}
            <span className="mt-1 block text-gold-ink">{tx.headlineAccent}</span>
          </h1>

          <p
            className="ps-enter mt-6 max-w-2xl text-balance text-2xl font-extrabold leading-snug text-ink sm:text-3xl"
            style={{ "--ps-delay": "110ms" } as React.CSSProperties}
          >
            {tx.tagline}
          </p>

          <p
            className="ps-enter mt-4 max-w-xl text-base leading-7 text-ink sm:text-lg sm:leading-8"
            style={{ "--ps-delay": "160ms" } as React.CSSProperties}
          >
            {tx.support}
          </p>

          <div
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            style={{ "--ps-delay": "210ms" } as React.CSSProperties}
          >
            <HashLink href="/#collections" onClick={() => track("collections")} className={PRIMARY}>
              {tx.primary}
              <ArrowRight className="size-4" aria-hidden="true" />
            </HashLink>
            <HashLink href="/#cad-prints" onClick={() => track("cad")} className={SECONDARY}>
              <Ruler className="size-5 text-gold-ink" aria-hidden="true" />
              {tx.secondary}
            </HashLink>
          </div>
        </div>
  );

  const facts = (
        <dl
          className={
            hasCollage
              ? "mx-auto grid max-w-7xl grid-cols-3 border-t border-sand px-5 py-7 sm:px-8 lg:py-9"
              : "grid grid-cols-3 border-t border-sand pt-6 lg:grid-cols-1 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0"
          }
        >
          {tx.facts.map((fact, i) => (
            <div
              key={fact.kicker}
              className={
                hasCollage
                  ? `pr-3 ${i > 0 ? "lg:border-l lg:border-sand lg:pl-8" : ""}`
                  : `pr-3 lg:pr-0 ${i > 0 ? "lg:border-t lg:border-sand" : ""} lg:py-7`
              }
            >
              <dt className="text-[11px] font-black uppercase tracking-[0.06em] text-gold-ink min-[360px]:tracking-[0.16em]">
                {fact.kicker}
              </dt>
              <dd className="mt-1">
                <span
                  className={`block text-[2rem] font-black leading-none tracking-tight text-ink sm:text-4xl ${
                    hasCollage ? "lg:text-5xl" : "lg:text-6xl"
                  }`}
                >
                  {fact.value}
                </span>
                <span className="mt-2 block text-[12px] font-semibold leading-4 text-ink-muted sm:text-sm">
                  {fact.note}
                </span>
              </dd>
            </div>
          ))}
        </dl>
  );

  return (
    <section id="top" className="cine-hero relative isolate overflow-hidden bg-ivory-bright text-ink">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-brand-gold/60" />

      {hasCollage ? (
        <>
          <div className="grid lg:min-h-[min(calc(100svh-6rem),48rem)] lg:grid-cols-[minmax(27rem,5fr)_minmax(0,7fr)] min-[75rem]:grid-cols-[minmax(532px,5fr)_minmax(0,7fr)]">
            <div className="flex items-center px-5 pb-8 pt-10 sm:px-8 sm:pt-14 lg:py-12 lg:pl-[max(2rem,calc((100vw-90rem)/2))] lg:pr-10 xl:pl-[max(4rem,calc((100vw-90rem)/2))]">
              {text}
            </div>
            {/* Below the buttons on phones and tablets, beside the text on desktop. */}
            {collage}
          </div>
          {facts}
        </>
      ) : (
        <div className="relative mx-auto grid max-w-7xl gap-10 px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-14 lg:grid-cols-[1.3fr_.7fr] lg:gap-16 lg:py-24">
          {text}
          {facts}
        </div>
      )}
    </section>
  );
}
