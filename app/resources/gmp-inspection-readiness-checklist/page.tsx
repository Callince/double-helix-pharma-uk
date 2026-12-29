import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { CTABand } from "@/components/sections/CTABand";
import { Icon } from "@/components/ui/Icon";
import { JsonLd } from "@/components/seo/JsonLd";
import { PrintButton } from "@/components/PrintButton";
import { DeckDownload } from "@/components/resources/DeckDownload";
import { DeckPreview } from "@/components/resources/DeckPreview";
import { ReadinessChecklist } from "@/components/resources/ReadinessChecklist";
import { pageMeta } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import { checklistSections as sections, checklistTotal as totalItems, checklistDeck } from "@/lib/resources/gmp-checklist";

const PATH = "/resources/gmp-inspection-readiness-checklist";

export const metadata: Metadata = pageMeta({
  title: "GMP Inspection-Readiness Checklist (Free PPT) | Double Helix Pharma",
  absoluteTitle: true,
  description:
    "A free, QP-built GMP inspection-readiness checklist covering the 10 areas an MHRA inspector examines — PQS, data integrity, suppliers, CAPA and more. Tick it online or download the PowerPoint.",
  path: PATH,
});

const steps = [
  { icon: "clipboard-check", title: "Score every checkpoint", body: "Tick what you can evidence today. In the PowerPoint, mark each one Met, Partial or Gap." },
  { icon: "target", title: "Prioritise the gaps", body: "Rank partials and gaps by inspection risk — data integrity, QP release and CAPA first." },
  { icon: "refresh-cw", title: "Close them with CAPA", body: "Give each gap an owner, a due date and the evidence that will prove it is fixed." },
] as const;

export default function ChecklistPage() {
  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to prepare for an MHRA GMP inspection",
    description:
      "A 10-area GMP inspection-readiness checklist covering the pharmaceutical quality system, data integrity, suppliers, CAPA and self-inspection.",
    totalTime: "P6W",
    step: sections.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.title,
      itemListElement: s.items.map((t) => ({ "@type": "HowToDirection", text: t })),
      url: `${site.url}${PATH}#area-${s.n}`,
    })),
  };
  const deckFile = {
    "@context": "https://schema.org",
    "@type": "DigitalDocument",
    name: "GMP Inspection-Readiness Checklist (PowerPoint)",
    encodingFormat: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    url: `${site.url}${checklistDeck.file}`,
    isAccessibleForFree: true,
    publisher: { "@type": "Organization", name: site.name, url: site.url },
  };

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Resources", path: "/resources" },
            { name: "GMP Inspection-Readiness Checklist", path: PATH },
          ]),
          howTo,
          deckFile,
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
                <span className="text-teal-ink">Checklist</span>
              </nav>
              <p className="label-mono mt-6 text-teal-ink">Free download · QP-built</p>
              <h1 className="mt-4 font-display text-[2.3rem] font-medium leading-[1.08] tracking-[-0.02em] text-navy sm:text-[3rem]">
                GMP Inspection-Readiness Checklist
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/80">
                A GMP inspection-readiness checklist is a structured, area-by-area review of the systems an MHRA (or
                EMA/FDA) inspector will examine — from the quality system and data integrity to suppliers, CAPA and
                self-inspection. Work through the {totalItems} checkpoints below to find your gaps{" "}
                <em className="font-display not-italic text-teal-ink">before</em> an inspector does.
              </p>
              <ul className="mt-7 flex flex-wrap gap-x-8 gap-y-3">
                {[
                  [String(sections.length), "areas"],
                  [String(totalItems), "checkpoints"],
                  ["EU GMP", "& ICH Q9/Q10 aligned"],
                ].map(([v, k]) => (
                  <li key={k} className="flex items-baseline gap-2">
                    <span className="font-display text-2xl font-medium text-navy">{v}</span>
                    <span className="text-sm text-muted">{k}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <DeckDownload href={checklistDeck.file} />
                <PrintButton label="Print / save as PDF" variant="outline" />
                <a
                  href="/contact"
                  className="group inline-flex items-center gap-1.5 px-2 py-3 text-[0.95rem] font-medium text-teal-ink"
                >
                  Have a QP run it with you
                  <Icon name="arrow-right" className="size-4 transition-transform group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>
            <DeckPreview
              kicker="Free resource · QP-built"
              title="GMP Inspection-Readiness Checklist"
              slides={checklistDeck.slides}
              features={[
                "One scoring table per area: status, owner, evidence",
                "Readiness scorecard to total Met / Partial / Gap",
                "Branded and editable for your own workshops",
              ]}
            />
          </div>
        </Container>
      </header>

      {/* How to use */}
      <section className="no-print border-b border-line bg-white py-12 sm:py-14">
        <Container>
          <ol className="grid gap-4 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-4 rounded-2xl bg-surface p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-teal-ink shadow-[0_8px_20px_-14px_rgba(6,41,92,0.5)]">
                  <Icon name={s.icon} className="size-5" />
                </span>
                <span>
                  <span className="label-mono text-muted">Step {i + 1}</span>
                  <span className="mt-1 block font-medium text-navy">{s.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{s.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Checklist */}
      <section className="bg-surface/60 py-12 sm:py-16">
        <Container>
          <ReadinessChecklist sections={sections} />

          {/* On-screen only: related services */}
          <div className="no-print mt-12 rounded-2xl border border-line bg-white p-6 sm:p-8 lg:ml-[18rem]">
            <h2 className="font-display text-xl font-medium text-navy">Turn the gaps into an inspection-ready operation</h2>
            <p className="mt-3 text-[0.98rem] leading-relaxed text-muted">
              Found items you can&apos;t confidently tick? That&apos;s exactly where we work. Explore the services behind
              each section:
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                { href: "/gmp-audit", label: "GMP & GDP Audits", desc: "Independent gap assessment & mock inspection" },
                { href: "/contract-qp", label: "Contract QP / RP / RPi", desc: "Qualified Person cover and batch release" },
                { href: "/qms-implementation", label: "QMS Implementation", desc: "Build the PQS, SOPs and data-integrity controls" },
                { href: "/site-readiness", label: "MIA / WDA Site Readiness", desc: "From application to a clean first inspection" },
              ].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="group flex items-start gap-3 rounded-xl border border-line bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-teal/40 hover:shadow-[0_18px_40px_-30px_rgba(6,41,92,0.5)]"
                >
                  <Icon name="shield-check" className="mt-0.5 size-5 shrink-0 text-teal-ink" />
                  <span>
                    <span className="block font-medium text-navy transition-colors group-hover:text-teal-ink">{l.label}</span>
                    <span className="mt-0.5 block text-sm text-muted">{l.desc}</span>
                  </span>
                </a>
              ))}
            </div>
            <p className="mt-6 text-sm text-muted">
              Prefer the full write-up? Read{" "}
              <a href="/blog/gmp-audit-readiness-checklist" className="font-medium text-teal-ink underline-offset-2 hover:underline">
                the complete GMP audit-readiness guide
              </a>
              , or see the{" "}
              <a href="/resources/india-to-uk-pharmaceutical-supply-chain" className="font-medium text-teal-ink underline-offset-2 hover:underline">
                India → UK supply-chain pathway
              </a>
              .
            </p>
          </div>
        </Container>
      </section>

      <div className="no-print">
        <CTABand
          title="Want a second pair of eyes before the MHRA arrives?"
          subtitle="A QP-led mock inspection finds the findings first — so your real inspection is the quiet one."
          primary={{ label: "Book a discovery call", href: "/contact" }}
        />
      </div>
    </>
  );
}
