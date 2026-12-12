"use client";

/**
 * CollectionsGrid — the homepage's index of the seven premium collections.
 *
 * Seven equal cards: a 4:3 preview, number, name, one line and a short quote
 * note. On a phone they are a swipeable row (`.ps-carousel`, globals.css);
 * from `md` a grid.
 *
 * WHAT THE PICTURES ARE
 *   Design previews, never photographs of finished work, and each one carries
 *   a "Design preview" label. Wallpaper Printing uses a published catalogue
 *   design passed in by the page (`wallpaperVisual`). A collection with no
 *   image of any kind (no stock photos, no fabricated samples) gets the same
 *   4:3 frame with the typographic CollectionVisual.
 *
 * NOTHING WAITS FOR AN ANIMATION
 *   Plain server-rendered markup; the only motion is a hover transition.
 *
 * `id="collections"` is load-bearing: the header, the bottom nav, the hero and
 * every collection page's breadcrumb link to `/#collections`.
 */

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { CollectionVisual } from "@/components/shop/collection-visual";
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
      className="scroll-mt-20 bg-brand-cream px-5 py-10 sm:px-8 sm:py-14 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <p className="flex items-center gap-3 text-[12px] font-black uppercase tracking-[0.2em] text-brand-navy">
          <span aria-hidden="true" className="h-px w-8 bg-brand-gold" />
          {tx.eyebrow}
        </p>
        <h2
          id="collections-grid-heading"
          className="mt-3 text-balance text-[2.2rem] font-black leading-[1.1] tracking-tight text-brand-navy sm:text-5xl"
        >
          {tx.heading}
        </h2>
        <p className="mt-3 max-w-md text-balance text-lg leading-8 text-slate-600">{tx.sub}</p>

        <ol className="ps-carousel mt-6 md:grid md:grid-cols-3 md:gap-5 lg:grid-cols-4">
          {COLLECTIONS.map((collection, i) => {
            const photo = hasCollectionPhotos(collection) ? collection.photos[0] : null;
            const wallpaper = collection.key === "premium-wallpaper-printing" ? wallpaperVisual : null;
            const isPreview = Boolean(wallpaper) || Boolean(photo && collection.photosAreDesignPreviews);
            return (
              <li key={collection.key}>
                <Link
                  href={`/collections/${collection.slug}/`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-brand-gold hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy motion-reduce:transition-none"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-brand-gold-light">
                    {wallpaper ??
                      (photo ? (
                        <Image
                          src={photo.src}
                          alt={photo.alt.en}
                          fill
                          sizes="(min-width:1024px) 24vw, (min-width:768px) 31vw, 72vw"
                          className="object-cover"
                        />
                      ) : (
                        <CollectionVisual
                          collectionKey={collection.key}
                          shortTitle={collection.shortTitle.en}
                          className="!rounded-none !border-0"
                        />
                      ))}
                    {isPreview ? (
                      <span className="absolute bottom-2 left-2 rounded bg-slate-950/70 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                        Design preview
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p aria-hidden="true" className="text-sm font-black tabular-nums text-gold-ink">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-1 text-lg font-black leading-snug tracking-tight text-brand-navy">
                      {collection.title.en}
                    </h3>
                    <p className="mt-1 text-[14px] leading-6 text-slate-600">{collection.tagline.en}</p>
                    <p className="mt-auto pt-3 text-[12px] font-semibold leading-4 text-slate-500">{PRICE_NOTE}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-[11px] leading-4 text-slate-500">
          Images marked “Design preview” are AI-assisted digital artworks, not photographs of finished work.
        </p>
      </div>
    </section>
  );
}
