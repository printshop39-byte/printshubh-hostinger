/**
 * FeaturedDesignsStrip — four real, published wallpaper designs near the top of
 * the homepage, each linking to its own page (server component).
 *
 * A dark "gallery wall": each design is a large framed scene, alternating sides
 * from `lg`, stacked on smaller screens. The WHOLE artwork is shown at its own
 * proportions on a warm mat, never cropped. Each frame slides in from its side
 * while scrolling (cine-motion.tsx).
 *
 * Renders nothing when fewer than two of the requested designs are public, so
 * the homepage never shows an empty shell.
 */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DesignImg } from "@/components/wallpapers/design-image";
import { catalogueUrl, designUrl, getCategories } from "@/lib/wallpapers/catalogue";
import { STYLE_NOTE, showcaseAlt } from "@/lib/wallpapers/showcase";
import type { PublicDesign } from "@/lib/wallpapers/types";

const SIZES = "(min-width:1280px) 880px, (min-width:1024px) 68vw, 100vw";

export async function FeaturedDesignsStrip({ designs }: { designs: PublicDesign[] }) {
  if (designs.length < 2) return null;
  const categories = await getCategories();
  const nameBySlug = new Map(categories.map((c) => [c.slug, c.name]));

  return (
    <section
      id="featured-designs"
      data-surface="dark"
      aria-labelledby="featured-designs-heading"
      className="scroll-mt-20 bg-forest-deep px-5 py-14 text-ivory sm:px-8 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div data-cine="rise" className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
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

        <ul className="mt-10 space-y-14 sm:mt-16 lg:space-y-28">
          {designs.map((design, i) => {
            const note = STYLE_NOTE[design.id];
            const flip = i % 2 === 1;
            return (
              <li key={design.id}>
                <Link
                  href={designUrl(design.categorySlug, design.id)}
                  className={`group grid gap-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold lg:items-end lg:gap-12 ${
                    flip ? "lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]" : "lg:grid-cols-[minmax(0,9fr)_minmax(0,3fr)]"
                  }`}
                >
                  <div
                    data-cine={flip ? "slide-right" : "slide-left"}
                    className={`bg-ivory-bright p-2 shadow-2xl shadow-black/40 ring-1 ring-brand-gold/60 sm:p-3.5 ${flip ? "lg:order-2" : ""}`}
                  >
                    <div className="overflow-hidden">
                      <DesignImg
                        image={design.image}
                        alt={showcaseAlt(design)}
                        sizes={SIZES}
                        low
                        className="block h-auto w-full"
                      />
                    </div>
                  </div>
                  <div data-cine="rise" className={`border-b border-brand-gold/50 pb-4 ${flip ? "lg:text-right" : ""}`}>
                    <p aria-hidden="true" className="font-display text-5xl leading-none text-brand-gold lg:text-7xl">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <p className="mt-4 font-mono text-[11px] font-bold tracking-[0.18em] text-brand-gold">{design.id}</p>
                    <h3 className="mt-1 font-display text-[1.7rem] leading-tight text-ivory lg:text-4xl">{design.title}</h3>
                    <p className="mt-2 text-sm text-ivory/80">
                      {nameBySlug.get(design.categorySlug)}
                      {note ? <span className="block text-[13px] italic text-brand-gold-light">{note}</span> : null}
                    </p>
                    <span className={`mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-black text-brand-gold-light`}>
                      View design
                      <ArrowRight className={`size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none`} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-12 text-xs font-semibold leading-5 text-ivory/75">
          AI-assisted design previews from the PRINTSHUBH collection. Final colours, size and material are confirmed on WhatsApp
          before printing.
        </p>
      </div>
    </section>
  );
}
