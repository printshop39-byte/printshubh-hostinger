"use client";

/**
 * CineMotion — the homepage's scroll movement.
 *
 * Elements opt in with `data-cine="<kind>"`. JavaScript rather than CSS view
 * timelines, because Firefox does not run those. No library and no scroll
 * hijacking: a passive scroll listener, one animation frame, transforms only.
 *
 * Positions are read from offsetTop, which ignores transforms, so moving an
 * element never changes its own measurement. The one fade is a featured
 * caption, just before the next screen would cut through it. If this script
 * never runs, or the visitor asks for reduced motion, the page is simply
 * still. Phones get half the distance.
 */

import { useEffect } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));

function pageTop(el: HTMLElement) {
  let y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
  return y;
}

export function CineMotion() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-cine]"));
    let frame = 0;

    const draw = () => {
      frame = 0;
      const vh = window.innerHeight;
      const y = window.scrollY;
      const k = window.innerWidth < 1024 ? 0.5 : 1;
      const hero = clamp(y / (vh * 0.9));

      // Read every position first, then write, so layout is computed once.
      const boxes = elements.map((el) => ({ top: pageTop(el), height: el.offsetHeight }));

      elements.forEach((el, i) => {
        if (reduced.matches) {
          el.style.transform = "";
          el.style.opacity = "";
          return;
        }
        const { top, height } = boxes[i];
        const enter = clamp((y + vh - top) / (vh * 0.6));
        const left = (1 - enter) ** 2; // distance still to travel, eased
        const through = clamp((y + vh - top) / (vh + height)) - 0.5;

        switch (el.dataset.cine) {
          case "caption": {
            // Sticky screens: only the live rectangles say where the next one is.
            const next = el.closest("li")?.nextElementSibling;
            const covered = next && next.getBoundingClientRect().top < el.getBoundingClientRect().bottom + 8;
            el.style.opacity = covered ? "0" : "";
            break;
          }
          case "zoom":
            el.style.transform = `translate3d(0, ${hero * 10 * k}%, 0) scale(${1 + hero * 0.3 * k})`;
            break;
          case "drift-a":
            el.style.transform = `translate3d(0, ${-hero * 110 * k}px, 0)`;
            break;
          case "drift-b":
            el.style.transform = `translate3d(0, ${-hero * 220 * k}px, 0)`;
            break;
          case "settle":
            el.style.transform = `scale(${1 + left * 0.3 * k})`;
            break;
          case "pan":
            el.style.transform = `translate3d(0, ${through * 20 * k}%, 0) scale(${1 + 0.22 * k})`;
            break;
          case "lift":
            el.style.transform = `translate3d(0, ${left * 110 * k}px, 0) scale(${1 - left * 0.08})`;
            break;
          case "rise":
            el.style.transform = `translate3d(0, ${left * 56 * k}px, 0)`;
            break;
        }
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, []);

  return null;
}
