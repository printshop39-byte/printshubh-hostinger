/**
 * FeaturedDesignsStrip — four real, published wallpaper designs near the top of
 * the homepage, each linking to its own page (server component).
 *
 * One design per screen: each fills the viewport under the header and stays put
 * while the next one scrolls up over it (CSS `position: sticky`), with a slow
 * zoom-out from cine-motion.tsx. The pictures are cropped to fill their space
 * (heavily on a portrait phone); the whole artwork is on the design's page.
 * With reduced motion the screens are simply listed one after another. *
 * Renders nothing when fewer than two of the requested designs are public, so
 * the homepage never shows an empty shell.
 */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DesignImg } from "@/components/wallpapers/design-image";
import { catalogueUrl, designUrl, getCategories } from "@/lib/wallpapers/catalogue";
import { STYLE_NOTE, showcaseAlt } from "@/lib/wallpapers/showcase";
import type { PublicDesign } from "@/lib/wallpapers/types";

/* A portrait screen crops a 16:9 design to its middle, so it needs more pixels
   than its width suggests. */
const SIZES = "(orientation: portrait) 200vw, 100vw";

export async function FeaturedDesignsStrip({ designs }: { designs: PublicDesign[] }) {
  if (designs.length < 2) return null;
  const categories = await getCategories();
  const nameBySlug = new Map(categories.map((c) => [c.slug, c.name]));

  return (
    <section
      id="featured-designs"
      data-surface="dark"
      aria-labelledby="featured-designs-heading"
      className="scroll-mt-14 bg-forest-deep text-ivory"
    >
      <div data-cine="rise" className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-x-6 gap-y-3 px-5 py-12 sm:px-8 sm:py-16">
        <div>
          <p className="flex items-center gap-3 text-[12px] font-black uppercase tracking-[0.2em] text-brand-gold">
            <span aria-hidden="true" className="h-px w-8 bg-brand-gold" />
            Featured designs
          </p>
          <h2
            id="featured-designs-heading"
            className="mt-4 text-balance text-[2.2rem] leading-[1.08] tracking-tight text-ivory sm:text-5xl lg:text-6xl"
          >
            From the wallpaper library.
          </h2>
        </div>
        <Link
          href={catalogueUrl()}
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-black text-ivory underline decoration-brand-gold decoration-2 underline-offset-4 transition hover:text-brand-gold-light"
        >
          View all designs
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {/* The ::after gives the last screen the same pause as the others. */}
      <ul className="after:block after:h-[30svh] motion-reduce:after:hidden">
        {designs.map((design, i) => {
          const note = STYLE_NOTE[design.id];
          return (
            <li
              key={design.id}
              className="sticky top-[57px] mb-[30svh] h-[calc(100svh-57px-3.75rem-env(safe-area-inset-bottom))] overflow-hidden bg-forest-deep shadow-[0_-24px_48px_rgba(0,0,0,0.45)] last:mb-0 md:h-[calc(100svh-57px)] motion-reduce:relative motion-reduce:top-0 motion-reduce:mb-2"
            >
              <Link
                href={designUrl(design.categorySlug, design.id)}
                className="group flex h-full flex-col focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-brand-gold"
              >
                {/* Portrait: the picture sits under the caption, so no words cover it. */}
                <div className="relative order-2 min-h-0 flex-1 overflow-hidden landscape:absolute landscape:inset-0">
                  <div data-cine="settle" className="absolute inset-0">
                    <DesignImg
                      image={design.image}
                      alt={showcaseAlt(design)}
                      sizes={SIZES}
                      low
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                {/* At the top, so the next screen reaches it last; it fades out just before that. */}
                <div
                  data-cine="caption"
                  className="relative z-10 order-1 border-b border-brand-gold/40 px-5 py-4 transition-opacity duration-200 motion-reduce:transition-none sm:px-8 landscape:absolute landscape:left-3 landscape:top-3 landscape:max-w-md landscape:rounded-xl landscape:border landscape:bg-[rgba(16,22,19,.84)] sm:landscape:left-8 sm:landscape:top-8 sm:landscape:px-7 sm:landscape:py-5 [@media(max-height:500px)]:!top-2 [@media(max-height:500px)]:!py-2"
                >
                    <p aria-hidden="true" className="font-display text-2xl leading-none text-brand-gold sm:text-4xl [@media(max-height:500px)]:hidden">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <p className="mt-2 [@media(max-height:500px)]:mt-0 font-mono text-[11px] font-bold tracking-[0.18em] text-brand-gold-light">{design.id}</p>
                    <h3 className="mt-1 font-display text-[1.6rem] leading-tight text-ivory sm:text-4xl [@media(max-height:500px)]:text-xl">{design.title}</h3>
                    <p className="mt-1 text-sm text-ivory">
                      {nameBySlug.get(design.categorySlug)}
                      {note ? <span className="italic text-brand-gold-light"> · {note}</span> : null}
                    </p>
                    <span className="mt-2 inline-flex min-h-[44px] items-center gap-2 text-sm font-black text-brand-gold-light">
                      View design
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
                    </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mx-auto max-w-7xl px-5 py-6 text-xs font-semibold leading-5 text-ivory/80 sm:px-8">
        AI-assisted design previews from the PRINTSHUBH collection. Final colours, size and material are confirmed on WhatsApp
        before printing.
      </p>
    </section>
  );
}
