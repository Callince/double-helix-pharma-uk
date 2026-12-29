import { HelixMotif } from "@/components/ui/HelixMotif";
import { Icon } from "@/components/ui/Icon";

/** A CSS mock of the deck's cover slide plus what's inside — sits beside the page title. */
export function DeckPreview({
  kicker,
  title,
  slides,
  features,
}: {
  kicker: string;
  title: string;
  slides: number;
  features: string[];
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_30px_60px_-40px_rgba(6,41,92,0.45)]">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-navy-deep p-5" aria-hidden>
        <HelixMotif className="absolute -right-3 top-0 h-full w-24 text-cyan/40" />
        <span className="inline-flex rounded-md bg-white px-2 py-1">
          <span className="block h-2.5 w-14 rounded-sm bg-[linear-gradient(90deg,var(--color-green),var(--color-teal))]" />
        </span>
        <p className="mt-5 text-[0.55rem] font-semibold uppercase tracking-[0.22em] text-cyan">{kicker}</p>
        <p className="mt-1.5 max-w-[72%] font-display text-[1.05rem] leading-tight text-white">{title}</p>
        <div className="absolute bottom-4 left-5 flex gap-1.5">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className={`size-2 rounded-full ${i < 2 ? "bg-lime" : "bg-white/20"}`} />
          ))}
        </div>
      </div>
      <div className="px-1 pb-1 pt-4">
        <p className="label-mono text-teal-ink">PowerPoint · {slides} editable slides</p>
        <ul className="mt-3 space-y-2">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink">
              <Icon name="badge-check" className="mt-0.5 size-4 shrink-0 text-green-ink" />
              {f}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
