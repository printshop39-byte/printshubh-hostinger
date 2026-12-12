"use client";

/**
 * HomeEnquiry — the homepage's closing call to action.
 *
 * Not a form. The site has no upload feature and this section does not add
 * one: files travel over WhatsApp, which is how every order starts. It offers
 * two ways to reach the studio: a WhatsApp message (primary) and a phone call.
 *
 * THE TELEPHONE NUMBER
 *   The number is the studio's WhatsApp number, WHATSAPP_NUMBER in
 *   lib/whatsapp.ts. It is already published as the tel: link in the footer,
 *   the mobile bottom bar, the Visit section and the contact page, and as the
 *   `telephone` of the site's structured data. Nothing new is asserted.
 *   The opening hours come from OPENING_HOURS (shop-profile.ts), which was
 *   copied from the Google Business Profile.
 *
 * ANALYTICS
 *   The WhatsApp button reuses the existing `service_whatsapp_click` event
 *   and the Meta lead pixel call. The phone link has no tracking, like every
 *   other tel: link on the site; no event was added.
 *
 * Nothing waits for an animation: plain server-rendered markup.
 */

import { MessageCircle, Phone } from "lucide-react";
import { trackWhatsAppLead } from "@/components/meta-pixel";
import { trackFunnelEvent } from "@/lib/analytics";
import { OPENING_HOURS } from "@/lib/shop-profile";
import { buildWhatsAppUrl, WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from "@/lib/whatsapp";

const copy: {
  eyebrow: string;
  heading: string;
  body: string;
  whatsapp: string;
  call: string;
  message: string;
} = {
  eyebrow: "Enquiry",
  heading: "Send your file. We confirm the rest.",
  body: "Send your file, size and copies on WhatsApp; the price is confirmed before work starts.",
  whatsapp: "Message us on WhatsApp",
  call: "Call",
  message:
    "Hello PrintShubh, I would like to send a file for printing. What I need / size / copies: ",
};

export function HomeEnquiry() {
  const tx = copy;

  const href = buildWhatsAppUrl({
    message: tx.message,
    campaign: "home-enquiry",
    content: "send-file",
  });

  const hours = OPENING_HOURS?.rows[0];

  return (
    <section
      id="enquiry"
      aria-labelledby="enquiry-heading"
      className="scroll-mt-20 border-t border-brand-gold/60 bg-brand-navy px-5 py-10 text-white sm:px-8 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-7xl">
        <div>
          <p className="flex items-center gap-3 text-[12px] font-black uppercase tracking-[0.2em] text-brand-gold-light">
            <span aria-hidden="true" className="h-px w-8 bg-brand-gold" />
            {tx.eyebrow}
          </p>
          <h2
            id="enquiry-heading"
            className="mt-4 max-w-2xl text-balance text-[2.2rem] font-black leading-[1.1] tracking-tight sm:text-5xl"
          >
            {tx.heading}
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
            {tx.body}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackWhatsAppLead();
                trackFunnelEvent("service_whatsapp_click", {
                  lang: "en",
                  surface: "home-enquiry",
                  service_key: "enquiry",
                });
              }}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-ivory px-6 text-base font-black text-forest transition hover:bg-white sm:w-auto motion-reduce:transition-none"
            >
              <MessageCircle className="size-5 text-[#128c4a]" aria-hidden="true" />
              {tx.whatsapp}
            </a>
            <a
              href={`tel:+${WHATSAPP_NUMBER}`}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl border border-white/30 px-6 text-base font-black text-white transition hover:bg-white/10 sm:w-auto motion-reduce:transition-none"
            >
              <Phone className="size-5" aria-hidden="true" />
              {tx.call} {WHATSAPP_DISPLAY}
            </a>
          </div>
          {hours ? (
            <p className="mt-3 text-sm font-semibold text-slate-400">
              {hours.days.en}, {hours.time.en}
            </p>
          ) : null}
        </div>

      </div>
    </section>
  );
}
