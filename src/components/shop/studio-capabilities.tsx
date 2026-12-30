"use client";

/**
 * StudioCapabilities — the homepage's "how it is printed" section.
 *
 * The collections say WHAT is printed and the CAD section says WHO the plans
 * are for. This section answers one different question: with what capability.
 * Its visual job is the "spec sheet": a large 11 and one plain row.
 *
 * WHAT IS STATED, AND WHERE IT COMES FROM
 *   - An 11-colour printing system and large-format printing: facts supplied
 *     by the owner and already stated on the About page.
 *   Nothing else. The printer's make and model are deliberately NOT named on
 *   the homepage (owner decision), and there is no list of materials here (the
 *   collections section already carries it), no resolution, speed, colour
 *   gamut, ink durability, warranty, certification, print width or "best /
 *   highest quality". CAD is not connected to this equipment either: whether
 *   plans go through it has not been confirmed.
 *
 * REAL PHOTOS ONLY, NO RENDERS
 *   A stock or generated image would not be this machine, so the photo frames
 *   render only when PRINTING_TECH_PHOTOS (shop-profile.ts) lists real files.
 *   While it is empty the section is type and a hairline panel.
 *
 * Nothing waits for an animation: no Reveal, no opacity-zero first state.
 */

import Image from "next/image";
import { PRINTING_TECH_PHOTOS, hasPrintingTechPhotos } from "@/lib/shop-profile";

const copy: {
  eyebrow: string;
  heading: string;
  body: string;
  big: string;
  bigLabel: string;
  rows: { label: string; value: string }[];
} = {
  eyebrow: "The studio",
  heading: "The machine behind the prints.",
  body: "Our interior prints are made on an 11-colour, large-format printing system.",
  big: "11",
  bigLabel: "colour printing system",
  rows: [{ label: "Capability", value: "Large-format printing" }],
};

export function StudioCapabilities() {
  const tx = copy;

  return (
    <section
      id="studio"
      aria-labelledby="studio-heading"
      className="cine-block scroll-mt-20 border-t border-brand-gold/30 bg-brand-cream px-5 py-10 sm:px-8 sm:py-14 lg:py-24"
    >
      <div className="mx-auto grid max-w-7xl gap-8 sm:gap-10 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-20">
        <div className="cine-rise">
          <p className="flex items-center gap-3 text-[12px] font-black uppercase tracking-[0.2em] text-brand-navy">
            <span aria-hidden="true" className="h-px w-8 bg-brand-gold" />
            {tx.eyebrow}
          </p>
          <h2
            id="studio-heading"
            className="mt-4 max-w-md text-balance text-[2.2rem] font-black leading-[1.1] tracking-tight text-brand-navy sm:text-5xl"
          >
            {tx.heading}
          </h2>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            {tx.body}
          </p>
        </div>

        <div className="cine-rise border border-brand-gold/50 bg-white/70 px-5 py-6 sm:px-8 sm:py-8">
          <p className="flex items-baseline gap-4">
            <span
              aria-hidden="true"
              className="text-[4.5rem] font-black leading-none tracking-tighter text-brand-gold sm:text-[6rem]"
            >
              {tx.big}
            </span>
            <span className="text-lg font-black leading-tight text-brand-navy sm:text-2xl">
              <span className="sr-only">{tx.big}-</span>
              {tx.bigLabel}
            </span>
          </p>

          <dl className="mt-6 border-t border-brand-gold/40">
            {tx.rows.map((row) => (
              <div
                key={row.label}
                className="grid gap-1 border-b border-brand-gold/40 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6"
              >
                <dt className="text-[12px] font-black uppercase tracking-[0.16em] text-slate-500">
                  {row.label}
                </dt>
                <dd className="text-base font-bold leading-6 text-brand-navy sm:text-lg">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {hasPrintingTechPhotos() && (
        <ul className="mx-auto mt-8 grid max-w-7xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PRINTING_TECH_PHOTOS.map((photo) => (
            <li key={photo.src}>
              <figure>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-brand-gold/40">
                  <Image
                    src={photo.src}
                    alt={photo.alt.en}
                    fill
                    sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-2 text-sm font-semibold text-slate-600">{photo.caption.en}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
