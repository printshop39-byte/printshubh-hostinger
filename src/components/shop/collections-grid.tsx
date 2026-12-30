"use client";

/**
 * CollectionsGrid — the homepage's index of the seven premium collections.
 *
 * Seven picture cards with the number, name, one line and a short quote note on
 * a dark shade at the foot of each. The first runs the full width from `md`,
 * the rest in two columns. On a phone they are a swipeable row
 * (`.ps-carousel`, globals.css).
 *
 * WHAT THE PICTURES ARE
 *   Design previews, never photographs of finished work, and each one carries
 *   a "Design preview" label. Wallpaper Printing uses a published catalogue
 *   design passed in by the page (`wallpaperVisual`). A collection with no
 *   image of any kind (no stock photos, no fabricated samples) gets the same
 *   card in plain sage with a hairline gold frame: no picture is invented.
 *
 * NOTHING WAITS FOR AN ANIMATION
 *   Plain server-rendered markup; hover, plus scroll movement of the cards and
 *   their pictures (cine-motion.tsx). Nothing fades.
 *
 * `id="collections"` is load-bearing: the header, the bottom nav, the hero and
 * every collection page's breadcrumb link to `/#collections`.
 */

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useFunnelViewEvent } from "@/lib/analytics";
import { COLLECTIONS, hasCollectionPhotos } from "@/lib/collections";

const PRICE_NOTE = "Custom sizes · Transparent quote before printing";

const t: { eyebrow: string; heading: string; sub: string } = {
  eyebrow: "Collections",
  heading: "What we print.",
  sub: "Seven collections, each available in your size.",
};

export function CollectionsGrid({ wallpaperVisual }: { wallpaperVisual?: React.ReactNode }) {
  const tx = t;

  const sectionRef = useRef<HTMLElement>(null);
  useFunnelViewEvent(sectionRef, "collections_grid_view", { lang: "en", surface: "collections-grid" });

  return (
    <section
      id="collections"
      ref={sectionRef}
      aria-labelledby="collections-grid-heading"
      className="scroll-mt-20 bg-sand px-5 py-14 sm:px-8 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div data-cine="rise">
          <p className="flex items-center gap-3 text-[12px] font-black uppercase tracking-[0.2em] text-gold-ink">
            <span aria-hidden="true" className="h-px w-8 bg-brand-gold" />
            {tx.eyebrow}
          </p>
          <h2
            id="collections-grid-heading"
            className="mt-4 text-balance text-[2.2rem] leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl"
          >
            {tx.heading}
          </h2>
          <p className="mt-3 max-w-md text-balance text-lg leading-8 text-ink">{tx.sub}</p>
        </div>

        <ol className="ps-carousel mt-8 md:grid md:grid-cols-2 md:gap-5">
          {COLLECTIONS.map((collection, i) => {
            const photo = hasCollectionPhotos(collection) ? collection.photos[0] : null;
            const wallpaper = collection.key === "premium-wallpaper-printing" ? wallpaperVisual : null;
            const isPreview = Boolean(wallpaper) || Boolean(photo && collection.photosAreDesignPreviews);
            const wide = i === 0;
            return (
              <li key={collection.key} className={wide ? "md:col-span-2" : ""}>
                <Link
                  href={`/collections/${collection.slug}/`}
                  data-cine="lift"
                  className={`group relative flex h-full min-h-[26rem] flex-col justify-end overflow-hidden rounded-xl bg-forest text-ivory shadow-lg shadow-forest-deep/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-deep md:min-h-0 ${
                    wide ? "md:aspect-[21/10]" : "md:aspect-[4/3]"
                  }`}
                >
                  {wallpaper || photo ? (
                    <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.05] motion-reduce:transition-none">
                      <div data-cine="pan" className="absolute inset-0">
                      {wallpaper ??
                        (photo ? (
                          <Image
                            src={photo.src}
                            alt={photo.alt.en}
                            fill
                            sizes="(min-width:1280px) 630px, (min-width:768px) 48vw, 80vw"
                            className="object-cover"
                          />
                        ) : null)}
                      </div>
                    </div>
                  ) : (
                    <span aria-hidden="true" className="absolute inset-4 border border-brand-gold/50" />
                  )}
                  {isPreview ? (
                    <span className="absolute left-3 top-3 rounded bg-slate-950/70 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                      Design preview
                    </span>
                  ) : null}
                  <div
                    className={`relative px-5 pb-5 sm:px-7 sm:pb-6 ${
                      wallpaper || photo ? "bg-[linear-gradient(transparent,rgba(16,22,19,.72)_4.5rem,rgba(16,22,19,.94))] pt-24" : ""
                    }`}
                  >
                    <p aria-hidden="true" className="text-[12px] font-black tabular-nums tracking-[0.2em] text-brand-gold">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-1 font-display text-[1.6rem] leading-tight text-ivory lg:text-[2.1rem]">
                      {collection.title.en}
                    </h3>
                    <p className="mt-1 text-[14px] leading-6 text-ivory">{collection.tagline.en}</p>
                    <p className="mt-2 text-[12px] font-semibold leading-4 text-brand-gold-light">{PRICE_NOTE}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
        <p className="mt-5 text-[12px] leading-4 text-ink">
          Images marked “Design preview” are AI-assisted digital artworks, not photographs of finished work.
        </p>
      </div>
    </section>
  );
}
