import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { CTABand } from "@/components/sections/CTABand";
import { Icon } from "@/components/ui/Icon";
import { JsonLd } from "@/components/seo/JsonLd";
import { DeckDownload } from "@/components/resources/DeckDownload";
import { DeckPreview } from "@/components/resources/DeckPreview";
import { pageMeta } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import {
  phases,
  stages,
  stageGroups,
  controlPoints,
  lifecycleActions,
  supplyChainDeck,
  type PhaseId,
} from "@/lib/resources/supply-chain";

const PATH = "/resources/india-to-uk-pharmaceutical-supply-chain";

export const metadata: Metadata = pageMeta({
  title: "India to UK Pharmaceutical Supply Chain: 11-Stage Pathway (Free PPT) | Double Helix Pharma",
  absoluteTitle: true,
  description:
    "The 11 regulated stages for bringing a medicine made in India to Great Britain — regulatory setup, Indian site qualification, export, MHRA import, QP release, GDP distribution. Free PowerPoint.",
  path: PATH,
});

// Phase → brand colour. `solid` carries white text at AA contrast.
const tone: Record<PhaseId, { solid: string; text: string; tint: string; ring: string }> = {
  plan: { solid: "bg-navy", text: "text-navy", tint: "bg-navy/[0.05]", ring: "border-navy/30" },
  make: { solid: "bg-green-ink", text: "text-green-ink", tint: "bg-green/[0.08]", ring: "border-green/40" },
  supply: { solid: "bg-teal-ink", text: "text-teal-ink", tint: "bg-teal/[0.07]", ring: "border-teal/40" },
};
const pad = (n: number) => String(n).padStart(2, "0");

export default function SupplyChainPage() {
  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to bring a medicine manufactured in India to the UK market",
    description:
      "An 11-stage pathway from UK regulatory setup and Indian manufacture to MHRA import, QP certification, GDP distribution and ongoing compliance.",
    step: stages.map((s) => ({
      "@type": "HowToStep",
      position: s.n,
      name: s.title,
      itemListElement: s.items.map((t) => ({ "@type": "HowToDirection", text: t })),
      url: `${site.url}${PATH}#stage-${pad(s.n)}`,
    })),
  };

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Resources", path: "/resources" },
            { name: "India to UK Pharmaceutical Supply Chain", path: PATH },
          ]),
          howTo,
        ]}
      />

      {/* Header */}
      <header className="border-b border-line bg-hero-light">
        <Container>
          <div className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
            <div>
              <nav aria-label="Breadcrumb" className="label-mono flex items-center gap-2 text-muted">
                <a href="/resources" className="transition-colors hover:text-teal-ink">Resources</a>
                <span aria-hidden>/</span>
                <span className="text-teal-ink">Supply chain</span>
              </nav>
              <p className="label-mono mt-6 text-teal-ink">End-to-end operating model · Free download</p>
              <h1 className="mt-4 font-display text-[2.3rem] font-medium leading-[1.08] tracking-[-0.02em] text-navy sm:text-[3rem]">
                India to UK Pharmaceutical Supply Chain
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/80">
                Bringing a medicine made in India to patients in Great Britain runs through{" "}
                <strong className="font-medium text-navy">11 regulated stages</strong> — from UK market and regulatory
                setup, through Indian site qualification, manufacture and export, to MHRA import, Qualified Person
                release, GDP distribution and ongoing compliance.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <DeckDownload href={supplyChainDeck.file} />
                <a
                  href="/contact"
                  className="group inline-flex items-center gap-1.5 px-2 py-3 text-[0.95rem] font-medium text-teal-ink"
                >
                  Plan your UK route with a QP
                  <Icon name="arrow-right" className="size-4 transition-transform group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>
            <DeckPreview
              kicker="End-to-end operating model"
              title="India to Great Britain Pharmaceutical Supply Chain"
              slides={supplyChainDeck.slides}
              features={[
                "The 11-stage journey on one overview slide",
                "Every stage's key activities, phase by phase",
                "Branded and editable for client or board briefings",
              ]}
            />
          </div>
        </Container>
      </header>

      {/* Overview: three phases */}
      <section className="bg-white py-16 sm:py-20">
        <Container>
          <p className="label-mono text-teal-ink">Overview</p>
          <h2 className="mt-3 font-display text-[1.9rem] font-medium leading-tight text-navy sm:text-[2.3rem]">The 11-stage journey</h2>
          <p className="mt-3 max-w-2xl text-[1.02rem] leading-relaxed text-muted">
            A sequential operating pathway linking UK market readiness, Indian supply, import, release and distribution.
          </p>
          <ol className="mt-10 grid gap-5 lg:grid-cols-3">
            {phases.map((p) => {
              const t = tone[p.id];
              return (
                <li key={p.id} className={`rounded-2xl p-6 ${t.tint}`}>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold text-white ${t.solid}`}>{p.range}</span>
                    <span className={`label-mono ${t.text}`}>{p.where}</span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-medium text-navy">{p.label}</h3>
                  <ul className="mt-4 space-y-2.5">
                    {stages
                      .filter((s) => s.phase === p.id)
                      .map((s) => (
                        <li key={s.n}>
                          <a href={`#stage-${pad(s.n)}`} className="group flex items-center gap-3 text-[0.98rem] text-ink">
                            <span className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold text-white ${t.solid}`}>
                              {pad(s.n)}
                            </span>
                            <span className="transition-colors group-hover:text-teal-ink">{s.title}</span>
                          </a>
                        </li>
                      ))}
                  </ul>
                </li>
              );
            })}
          </ol>
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <span className="label-mono mr-1 text-muted">Control points throughout</span>
            {controlPoints.map((c) => (
              <span key={c} className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm text-ink">
                {c}
              </span>
            ))}
          </div>
        </Container>
      </section>

      {/* Stage chapters */}
      <section className="border-t border-line bg-surface/60 py-16 sm:py-20">
        <Container>
          <div className="space-y-16">
            {stageGroups.map((g) => {
              const groupStages = g.stages.map((n) => stages[n - 1]);
              const t = tone[groupStages[0].phase];
              const phase = phases.find((p) => p.id === groupStages[0].phase)!;
              const range = g.stages.length > 1 ? `Stages ${pad(g.stages[0])}–${pad(g.stages[g.stages.length - 1])}` : `Stage ${pad(g.stages[0])}`;
              return (
                <div key={g.n}>
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="max-w-2xl">
                      <p className={`label-mono ${t.text}`}>
                        {range} · {phase.label}
                      </p>
                      <h2 className="mt-2 font-display text-[1.6rem] font-medium leading-tight text-navy sm:text-[1.9rem]">{g.title}</h2>
                      <p className="mt-2 text-[1.02rem] leading-relaxed text-muted">{g.summary}</p>
                    </div>
                    {/* progress dots */}
                    <div className="flex gap-1.5" aria-hidden>
                      {stages.map((s) => (
                        <span key={s.n} className={`size-2 rounded-full ${g.stages.includes(s.n) ? tone[s.phase].solid : "bg-line"}`} />
                      ))}
                    </div>
                  </div>

                  {g.stages.length > 1 ? (
                    <div className="mt-7 grid gap-5 md:grid-cols-2">
                      {groupStages.map((s) => (
                        <article key={s.n} id={`stage-${pad(s.n)}`} className="scroll-mt-24 rounded-2xl border border-line bg-white p-6 sm:p-7">
                          <div className="flex items-center gap-4">
                            <span className={`grid size-12 shrink-0 place-items-center rounded-full font-display text-lg text-white ${t.solid}`}>{pad(s.n)}</span>
                            <div>
                              <h3 className="font-display text-xl font-medium text-navy">{s.title}</h3>
                              <p className="label-mono mt-0.5 text-muted">{s.items.length} key activities</p>
                            </div>
                          </div>
                          <ul className="mt-5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                            {s.items.map((item) => (
                              <li key={item} className="flex items-start gap-2.5 text-[0.95rem] leading-snug text-ink">
                                <span className={`mt-[0.3rem] size-3 shrink-0 rounded-[3px] border-[1.5px] ${t.ring}`} aria-hidden />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </article>
                      ))}
                    </div>
                  ) : (
                    // Stage 11 — the lifecycle loop
                    <div id={`stage-${pad(g.stages[0])}`} className="mt-7 grid scroll-mt-24 gap-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
                      <div className="rounded-2xl border border-line bg-white p-6 sm:p-7">
                        <div className="flex items-center gap-4">
                          <span className={`grid size-12 shrink-0 place-items-center rounded-full font-display text-lg text-white ${t.solid}`}>{pad(g.stages[0])}</span>
                          <div>
                            <h3 className="font-display text-xl font-medium text-navy">{groupStages[0].title}</h3>
                            <p className="label-mono mt-0.5 text-muted">A continuous loop</p>
                          </div>
                        </div>
                        <ol className="mt-6 grid gap-3 sm:grid-cols-2">
                          {groupStages[0].items.map((item, i) => (
                            <li key={item} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-[0.95rem] text-ink ${t.tint}`}>
                              <Icon name="refresh-cw" className={`size-4 shrink-0 ${t.text}`} />
                              <span>
                                <span className="sr-only">{i + 1}. </span>
                                {item}
                              </span>
                            </li>
                          ))}
                        </ol>
                      </div>
                      <div className="rounded-2xl bg-ink-gradient p-7 text-white">
                        <p className="label-mono text-cyan">After first supply</p>
                        <h3 className="mt-3 font-display text-2xl font-medium text-white">Keep the system in control</h3>
                        <ol className="mt-6 space-y-4">
                          {lifecycleActions.map((a, i) => (
                            <li key={a} className="flex items-center gap-3.5">
                              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-lime text-sm font-semibold text-navy-deep">{i + 1}</span>
                              <span className="text-[1rem] text-white/90">{a}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Where we help */}
      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-start">
            <div>
              <p className="label-mono text-teal-ink">Where we help</p>
              <h2 className="mt-3 font-display text-[1.7rem] font-medium leading-tight text-navy sm:text-[2rem]">
                Support for the stages that carry the most regulatory risk
              </h2>
              <p className="mt-3 text-[1.02rem] leading-relaxed text-muted">
                From Indian site and supplier qualification to QP certification and GDP distribution in the UK.
              </p>
              <DeckDownload href={supplyChainDeck.file} label="Get the PowerPoint" className="mt-6" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { href: "/supplier-management", label: "Supplier & Vendor Management", stages: "Stages 03–04" },
                { href: "/contract-qp", label: "Contract QP, RP & RPi", stages: "Stages 07–09" },
                { href: "/site-readiness", label: "Site Readiness (MIA / WDA)", stages: "Stages 07 & 09" },
                { href: "/gdp-supply-chain", label: "GDP Transport & Supply Chain", stages: "Stages 06 & 10" },
              ].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="group flex items-start gap-3 rounded-xl border border-line bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-teal/40 hover:shadow-[0_18px_40px_-30px_rgba(6,41,92,0.5)]"
                >
                  <Icon name="truck" className="mt-0.5 size-5 shrink-0 text-teal-ink" />
                  <span>
                    <span className="block font-medium text-navy transition-colors group-hover:text-teal-ink">{l.label}</span>
                    <span className="label-mono mt-1 block text-muted">{l.stages}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
          <p className="mt-10 rounded-2xl border border-line bg-surface px-6 py-5 text-sm leading-relaxed text-muted">
            <strong className="text-navy">A guide only:</strong> requirements depend on your product, licences and route
            to market. Confirm against current MHRA guidance, EudraLex Volume 4 and your own licence conditions.
          </p>
        </Container>
      </section>

      <CTABand
        title="Bringing a medicine from India to the UK?"
        subtitle="Talk to a Qualified Person about your route — from site and supplier qualification to batch release and GDP distribution."
        primary={{ label: "Book a discovery call", href: "/contact" }}
      />
    </>
  );
}
