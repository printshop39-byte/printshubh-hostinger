"use client";

/**
 * HowItWorks — the homepage's compact three-step process strip.
 *
 * Choose or share a file → confirm size and price on WhatsApp → print and
 * collect at the studio.
 *
 * WHAT IT DELIBERATELY DOES NOT SAY
 *   No delivery, shipping, installation, courier, turnaround time or "same
 *   day". None has been confirmed. The last step is collection at the studio.
 *   The 11-colour system is stated for INTERIOR prints only: whether CAD plans
 *   go through it has not been confirmed.
 *
 * Nothing waits for an animation: plain server-rendered markup.
 */


type Step = { title: string; text: string };

const copy: { eyebrow: string; heading: string; steps: Step[] } = {
  eyebrow: "How it works",
  heading: "Three steps to your print.",
  steps: [
    { title: "Choose or share your file", text: "A design from our library, your PDF or your AutoCAD drawing." },
    { title: "Confirm size & price", text: "Size, material and price are confirmed on WhatsApp before work starts." },
    { title: "Print & collect", text: "Collect from the studio in Kolhapur. Interior prints are made on our 11-colour, large-format system." },
  ],
};

export function HowItWorks() {
  const tx = copy;

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="cine-block scroll-mt-20 bg-white px-5 py-10 sm:px-8 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-7xl">
        <p className="flex items-center gap-3 text-[12px] font-black uppercase tracking-[0.2em] text-brand-navy">
          <span aria-hidden="true" className="h-px w-8 bg-brand-gold" />
          {tx.eyebrow}
        </p>
        <h2
          id="process-heading"
          className="mt-4 max-w-2xl text-balance text-[2.2rem] font-black leading-[1.1] tracking-tight text-brand-navy sm:text-5xl"
        >
          {tx.heading}
        </h2>

        <ol className="cine-rise mt-6 border-b border-brand-gold/40 sm:mt-8 md:grid md:grid-cols-3 md:gap-8 md:border-b-0">
          {tx.steps.map((step, i) => (
            <li
              key={step.title}
              className="grid grid-cols-[3rem_1fr] gap-x-4 border-t border-brand-gold/40 py-4 md:block md:py-6"
            >
              <span
                aria-hidden="true"
                className="text-3xl font-black tabular-nums leading-none text-brand-gold md:text-4xl"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="md:mt-4">
                <h3 className="text-xl font-black leading-tight tracking-tight text-brand-navy">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[15px] leading-6 text-slate-600">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
