"use client";

import { useEffect, useState } from "react";
import type { ChecklistSection } from "@/lib/resources/gmp-checklist";

// ponytail: ticks are keyed by position; bump the version if items are reordered.
const KEY = "dh-gmp-checklist-v1";
const idOf = (s: ChecklistSection, i: number) => `${s.n}-${i}`;

/** The checklist with tickable checkpoints, saved in this browser only (no account, no server). */
export function ReadinessChecklist({ sections }: { sections: ChecklistSection[] }) {
  const [done, setDone] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setDone(new Set(JSON.parse(raw)));
    } catch {
      /* storage blocked — ticks just won't persist */
    }
  }, []);

  const save = (next: Set<string>) => {
    setDone(next);
    try {
      localStorage.setItem(KEY, JSON.stringify([...next]));
    } catch {}
  };
  const toggle = (id: string) => {
    const next = new Set(done);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    save(next);
  };

  const countIn = (s: ChecklistSection) => s.items.filter((_, i) => done.has(idOf(s, i))).length;
  const total = sections.reduce((n, s) => n + s.items.length, 0);
  const count = sections.reduce((n, s) => n + countIn(s), 0);
  const pct = Math.round((count / total) * 100);

  const bar = (
    <div className="h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Checklist progress">
      <div className="h-full rounded-full bg-teal-ink transition-[width] duration-500" style={{ width: `${pct}%` }} />
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-10">
      {/* Desktop: sticky progress + area nav */}
      <aside className="no-print hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-line bg-white p-5">
          <p className="label-mono text-muted">Your progress</p>
          <p className="mt-2 font-display text-[2.1rem] font-medium leading-none text-navy">
            {pct}
            <span className="text-xl text-muted">%</span>
          </p>
          <p className="mt-1.5 text-sm text-muted">
            {count} of {total} checkpoints met
          </p>
          <div className="mt-4">{bar}</div>
          <nav aria-label="Checklist areas" className="mt-5 space-y-0.5 border-t border-line pt-4">
            {sections.map((s) => {
              const c = countIn(s);
              return (
                <a
                  key={s.n}
                  href={`#area-${s.n}`}
                  title={s.title}
                  className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[0.85rem] text-ink transition-colors hover:bg-surface hover:text-navy"
                >
                  <span className="font-mono text-[0.72rem] text-teal-ink">{s.n}</span>
                  <span className="min-w-0 flex-1 truncate">{s.short}</span>
                  <span className={`text-[0.72rem] tabular-nums ${c === s.items.length ? "font-semibold text-green-ink" : "text-muted"}`}>
                    {c}/{s.items.length}
                  </span>
                </a>
              );
            })}
          </nav>
          <p className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 text-[0.72rem] text-muted">
            Saved in this browser only
            {count > 0 && (
              <button type="button" onClick={() => save(new Set())} className="underline-offset-2 transition-colors hover:text-navy hover:underline">
                Clear
              </button>
            )}
          </p>
        </div>
      </aside>

      <div>
        {/* Mobile: compact sticky progress */}
        <div className="no-print sticky top-16 z-10 -mx-1 mb-5 rounded-xl border border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="mb-2 flex items-baseline justify-between text-sm">
            <span className="font-medium text-navy">{count} of {total} met</span>
            <span className="tabular-nums text-muted">{pct}%</span>
          </div>
          {bar}
        </div>

        <div data-print-root>
          <div className="hidden print:mb-6 print:block">
            <p className="text-sm font-semibold text-navy">Double Helix Pharma UK — GMP Inspection-Readiness Checklist</p>
            <p className="text-xs text-muted">doublehelixpharma.co.uk/resources/gmp-inspection-readiness-checklist</p>
          </div>

          <div className="space-y-5">
            {sections.map((s) => {
              const c = countIn(s);
              const complete = c === s.items.length;
              return (
                <section key={s.n} id={`area-${s.n}`} className="scroll-mt-24 break-inside-avoid rounded-2xl border border-line bg-white p-5 sm:p-7">
                  <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                    <div className="flex min-w-0 items-start gap-4">
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-teal/10 font-display text-lg text-teal-ink">{s.n}</span>
                      <div className="min-w-0">
                        <h2 className="font-display text-xl font-medium leading-snug text-navy">{s.title}</h2>
                        <p className="label-mono mt-1 text-muted">{s.ref}</p>
                      </div>
                    </div>
                    <span
                      className={`no-print mt-1 shrink-0 rounded-full px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                        complete ? "bg-green/15 text-green-ink" : "bg-surface text-muted"
                      }`}
                    >
                      {c}/{s.items.length}
                    </span>
                  </div>
                  <ul className="mt-1 divide-y divide-line/70">
                    {s.items.map((item, i) => {
                      const id = idOf(s, i);
                      const on = done.has(id);
                      return (
                        <li key={id}>
                          <label className="flex cursor-pointer items-start gap-3.5 py-3">
                            <input
                              type="checkbox"
                              checked={on}
                              onChange={() => toggle(id)}
                              className="mt-[0.3rem] size-[1.05rem] shrink-0 cursor-pointer accent-teal-ink"
                            />
                            <span className={`text-[0.98rem] leading-relaxed transition-colors ${on ? "text-ink/55" : "text-ink"}`}>
                              <span className="mr-2 font-mono text-[0.75rem] text-teal-ink">
                                {Number(s.n)}.{i + 1}
                              </span>
                              {item}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>

          <p className="mt-6 hidden text-xs leading-relaxed text-muted print:block">
            © Double Helix Pharma UK Ltd. A guide only — confirm against the current EudraLex Vol. 4, MHRA guidance and your
            own licence conditions. Need help closing the gaps? doublehelixpharma.co.uk/contact
          </p>
        </div>
      </div>
    </div>
  );
}
