/**
 * HeroCollage — the hero's wallpaper "wall": one large real, published design
 * preview with two smaller ones floating over it (server component; the hero itself is a client component and
 * receives this as a slot).
 *
 * WHAT IT IS AND IS NOT
 *   These are PREVIEWS of designs in the PRINTSHUBH catalogue. They are not
 *   photographs of finished walls or of installed prints, and the caption says
 *   so. Nothing here implies otherwise.
 *
 * CROP
 *   The large tile fills the hero and is deliberately cropped (object-cover);
 *   the floating tiles are 16:10. The whole artwork is on the design's own page
 *   and in the catalogue.
 *
 * Designs come from getShowcase() (published only). Each tile links to the
 * design's own page. Tile sizes come from aspect-ratio or the grid, so nothing
 * shifts while images load.
 */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DesignImg } from "@/components/wallpapers/design-image";
import { catalogueUrl, designUrl } from "@/lib/wallpapers/catalogue";
import { showcaseAlt } from "@/lib/wallpapers/showcase";
import type { PublicDesign } from "@/lib/wallpapers/types";

function Tile({
  design,
  sizes,
  priority = false,
  className = "",
  cine,
}: {
  design: PublicDesign;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Scroll movement, see cine-motion.tsx. */
  cine?: "zoom" | "drift-a" | "drift-b";
}) {
  return (
    <Link
      href={designUrl(design.categorySlug, design.id)}
      data-cine={cine}
      className={`group block overflow-hidden bg-brand-gold-light focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand-gold ${className}`}
    >
      <DesignImg
        image={design.image}
        alt={showcaseAlt(design)}
        sizes={sizes}
        priority={priority}
        low={!priority}
        className="h-full w-full object-cover"
      />
    </Link>
  );
}

export function HeroCollage({ designs }: { designs: PublicDesign[] }) {
  const [a, b, c] = designs;
  if (!a) return null;

  const float =
    "absolute aspect-[16/10] w-[44%] rounded-lg shadow-2xl shadow-forest-deep/50 ring-4 ring-ivory-bright sm:ring-[6px] lg:w-[31%]";

  return (
    <div className="flex min-w-0 flex-col">
      <div className="relative aspect-[4/3] flex-1 overflow-hidden sm:aspect-[16/10] lg:aspect-auto">
        <Tile
          design={a}
          sizes="(min-width:1024px) 70vw, 100vw"
          priority
          className="!absolute inset-0"
          cine="zoom"
        />
        {b && <Tile design={b} sizes="(min-width:1024px) 20vw, 44vw" cine="drift-a" className={`bottom-[8%] left-[5%] ${float}`} />}
        {c && <Tile design={c} sizes="(min-width:1024px) 20vw, 44vw" cine="drift-b" className={`bottom-[26%] right-[5%] ${float}`} />}
      </div>
      <p className="flex flex-wrap items-center justify-between gap-x-4 px-5 pt-1 text-[11px] leading-4 text-ink-muted sm:px-8 lg:px-4">
        <span>AI-assisted design previews from the PRINTSHUBH catalogue, including Madhubani-inspired and Pichwai-inspired designs.</span>
        <Link
          href={catalogueUrl()}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-[12px] font-black text-gold-ink transition hover:text-ink"
        >
          Browse all designs
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </p>
    </div>
  );
}
