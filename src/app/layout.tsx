import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import localFont from "next/font/local";
import "./globals.css";
import "maplibre-gl/dist/maplibre-gl.css";
import { LanguageProvider } from "@/components/language-context";
import { MetaPixel } from "@/components/meta-pixel";
import { GA4Analytics } from "@/components/ga4-analytics";
import { ClarityAnalytics } from "@/components/clarity-analytics";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { HydrationFlag } from "@/components/hydration-flag";
import { LocalBusinessJsonLd } from "@/components/shop/local-business-jsonld";
import { LegacyPriceAssistant } from "@/components/legacy-price-assistant";

/* GeistSans comes from the "geist" npm package (official Vercel
 * package) rather than next/font/google. The package itself wraps
 * next/font/local around font files it ships in node_modules, already using
 * the same --font-geist-sans / --font-geist-mono variable names this file
 * used before — so every consumer of those CSS variables (globals.css,
 * Tailwind config) needed no change. See the Noto Sans Devanagari block
 * below for why this swap happened.
 *
 * GeistMono is not loaded: nothing used it (globals.css names "Geist Mono",
 * which never matched the package's font family), yet it was preloaded on
 * every page. */

/* Noto Sans Devanagari, self-hosted via next/font/local instead of
 * next/font/google.
 *
 * WHY: next/font/google fetches font files from Google Fonts' CDN at BUILD
 * time (not runtime) — Next.js has no offline fallback for it. On a machine
 * without reachable access to fonts.googleapis.com / fonts.gstatic.com
 * (true on this dev box; unverified on the actual Hostinger/Vercel build
 * host, but a build must not depend on that reachability either way),
 * `next build` failed outright (`next/font/google` loader TypeError,
 * "Empty dependency"). Geist was already free of this because the "geist"
 * package self-hosts; Devanagari was not.
 *
 * The four .woff2 files in ./fonts/noto-sans-devanagari/ are the same Noto
 * Sans Devanagari weights (400/600/700/900) this site always used — pulled
 * from the @fontsource/noto-sans-devanagari npm package (SIL Open Font
 * License, see ./fonts/noto-sans-devanagari/LICENSE.txt) and checked into
 * the repo as static assets, not fetched at build or request time. Nothing
 * about the rendered typography changes: same family, same four weights,
 * same variable name, same `display: "swap"`. */
const notoDevanagari = localFont({
  src: [
    { path: "./fonts/noto-sans-devanagari/NotoSansDevanagari-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/noto-sans-devanagari/NotoSansDevanagari-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/noto-sans-devanagari/NotoSansDevanagari-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/noto-sans-devanagari/NotoSansDevanagari-900.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-noto-devanagari",
  display: "swap",
  /* Not preloaded: the public site is English, so these ~205 KB are only
   * needed on pages that actually contain Devanagari text. The @font-face
   * rules stay, so the browser still fetches them on demand there. */
  preload: false,
});

/* Display serif for headings: Geist Serif, SIL OFL (licence copied next to
 * the file), taken from the "geist" package already in node_modules and
 * self-hosted from ./fonts/geist-serif/ — no network fetch at build/request.
 *
 * It is a SINGLE-WEIGHT font. "GeistSerifVF.woff2" has an fvar table, but its
 * only axis is ELSH (element shape, 0–100); there is no wght axis and
 * OS/2 usWeightClass is 400. It is therefore declared as weight 400, and the
 * heading rules in globals.css request 400 and disable synthetic bolding so
 * the browser never fakes a heavier weight. No genuinely variable serif with
 * a usable licence exists locally. */
const displaySerif = localFont({
  src: [{ path: "./fonts/geist-serif/GeistSerifVF.woff2", weight: "400", style: "normal" }],
  variable: "--font-display-serif",
  display: "swap",
});

const SITE_URL = "https://www.printshubh.shop";

/* ── Site-wide metadata ────────────────────────────────────────────────
 *
 * metadataBase lets every Open Graph / Twitter image URL on child pages
 * stay relative ("/og.png") and still resolve to the canonical
 * https://www.printshubh.shop/og.png.
 *
 * The homepage overrides title / description in src/app/page.tsx — this
 * default copy is what every other page inherits unless it sets its own. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PRINTSHUBH — Premium Print & Visual Studio",
    template: "%s | PRINTSHUBH",
  },
  description:
    "Premium wallpaper, canvas, wall art, rexine, satin fabric and vinyl printing — plus everyday Jumbo Xerox, photo and digital services. WhatsApp first.",
  applicationName: "PrintShubh",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL + "/",
    siteName: "PrintShubh",
    title: "PRINTSHUBH — Premium Print & Visual Studio",
    description:
      "Premium wallpaper, canvas, wall art, rexine, satin fabric and vinyl printing — plus everyday Jumbo Xerox, photo and digital services.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PRINTSHUBH — Premium Print & Visual Studio",
    description:
      "Premium print and visual studio — wallpaper, canvas, wall art and more.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  /* Site icons are NOT listed here on purpose. The App Router builds the
   * <link> tags (with a content hash, so browsers pick up a changed icon)
   * from the files in this folder: favicon.ico (16/32/48), icon.png (32x32),
   * icon1.png (192x192) and apple-icon.png (180x180). All are made from the
   * supplied PRINTSHUBH emblem. */
};

/* ── JSON-LD: one business entity, three linked nodes ────────────────
 *
 * The business is described ONCE, by the PrintShop node in
 * src/components/shop/local-business-jsonld.tsx, which is rendered from
 * this layout so every route carries it.
 *
 * Previously this file also emitted a ProfessionalService node for the same
 * business. Two un-linked local-business nodes at one URL invite Google to
 * read them as two different companies and split the entity signals — the
 * opposite of what local SEO needs. That node is gone; PrintShop supersedes
 * it and carries the same telephone / email / areaServed.
 *
 * What is left is a small graph joined by stable @ids:
 *
 *   #organization  — the brand      (this file)
 *   #printshop     — the business   (local-business-jsonld.tsx),
 *                    parentOrganization → #organization
 *   #website       — the site       (this file), publisher → #organization
 *
 * The @id values are permanent. Service pages reference #printshop as their
 * provider instead of restating the business inline, so the description
 * lives in exactly one place. */

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": SITE_URL + "/#website",
  name: "PrintShubh",
  url: SITE_URL + "/",
  inLanguage: "en-IN",
  publisher: { "@id": SITE_URL + "/#organization" },
};

/* ── JSON-LD: Organization ───────────────────────────────────────────
 *
 * The brand entity. The PrintShop node carries the local-business signals
 * and points back here via parentOrganization; Organization adds the logo +
 * contactPoint Google uses for the brand knowledge panel.
 *
 * No address is asserted here. Once SHOP_ADDRESS is filled in
 * (src/lib/shop-profile.ts) the address appears on the PrintShop node only,
 * so there is one place to keep in sync with the Google Business Profile. */
const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": SITE_URL + "/#organization",
  name: "PrintShubh",
  alternateName: "PRINTSHUBH JUMBO XEROX",
  url: SITE_URL + "/",
  logo: SITE_URL + "/brand/printshubh-logo.png",
  email: "support@printshubh.shop",
  areaServed: { "@type": "State", name: "Maharashtra" },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+91 86258 01907",
    contactType: "customer support",
    availableLanguage: ["Marathi", "English"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${GeistSans.variable} ${notoDevanagari.variable} ${displaySerif.variable} h-full`}
    >
      <head>
        {/* Structured data — plain <script> tags, emitted server-side with
            no JS-evaluation cost, one node per tag so each is easy to read
            in the Rich Results Test. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationLd),
          }}
        />
        {/* The single business entity, on every route. */}
        <LocalBusinessJsonLd />
        {/* ── Failure-safe for JS-driven scroll reveals ──────────────────
         *
         * Framer Motion serialises its `initial` state into the server HTML,
         * so every <Reveal> / <Stagger> section ships as
         * style="opacity:0;transform:translateY(…)" and only becomes visible
         * once React hydrates and the IntersectionObserver fires.
         *
         * If the bundle never arrives — a failed chunk, a blocked CDN, an
         * old browser — that content stays invisible forever, while the
         * header, hero and footer render fine. The page would look broken
         * rather than degraded.
         *
         * <noscript> covers the scripting-disabled case declaratively. It
         * does NOT cover "JS enabled but the bundle failed", so the small
         * inline script below is the real backstop: it schedules a check and,
         * if hydration has not cleared the inline opacity within a few
         * seconds, reveals everything. On a healthy page load Framer has
         * long since taken over and the check is a no-op. */}
        <noscript>
          <style
            dangerouslySetInnerHTML={{
              __html:
                '[style*="opacity:0"]{opacity:1!important;transform:none!important}',
            }}
          />
        </noscript>
        {/* Two distinct failure modes, two rules:
         *
         *   no `data-hydrated`  → React never mounted. Reveal everything.
         *   `data-hydrated` set → React mounted, so Framer owns these
         *                         elements. Reveal only what is INSIDE the
         *                         viewport and still computed-invisible: on a
         *                         healthy page Framer clears in-view elements
         *                         immediately, so anything still hidden there
         *                         means the IntersectionObserver is not
         *                         firing. Below-fold elements are left alone
         *                         so the reveal animation survives.
         *
         * The in-view sweep repeats on scroll (throttled) because a broken
         * observer stays broken as the visitor moves down the page.
         *
         * Opacity is read from getComputedStyle, not from the attribute
         * substring: "opacity:0.5" contains "opacity:0", and matching on text
         * alone would snap mid-animation elements to their end state. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var S='[style*="opacity:0"]',t=0;function inView(el){var r=el.getBoundingClientRect();return r.bottom>0&&r.top<(window.innerHeight||0)}function sweep(all){var n=document.querySelectorAll(S);for(var i=0;i<n.length;i++){var el=n[i];if(getComputedStyle(el).opacity!=="0")continue;if(all||inView(el)){el.style.opacity="1";el.style.transform="none"}}}window.addEventListener("load",function(){setTimeout(function(){if(!document.documentElement.hasAttribute("data-hydrated")){sweep(true);return}sweep(false);window.addEventListener("scroll",function(){if(t)return;t=setTimeout(function(){t=0;sweep(false)},400)},{passive:true})},4000)})})();`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col antialiased pb-[calc(72px+env(safe-area-inset-bottom))] md:pb-0">
        <HydrationFlag />
        <MetaPixel />
        {/* GA4 + Clarity are the funnel channel's first real subscribers.
            @vercel/analytics stays excluded — it only works behind Vercel's
            edge and 404s on Hostinger (see the history note in
            src/lib/analytics.ts). Both components below are OFF by default
            and render nothing until their env var is set. */}
        <GA4Analytics />
        <ClarityAnalytics />
        <LanguageProvider>
          {children}
          {/* App-style sticky bottom nav — mobile only */}
          <MobileBottomNav />
        </LanguageProvider>
        <LegacyPriceAssistant />
      </body>
    </html>
  );
}
