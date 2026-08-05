import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import { services as siteServices } from "@/lib/site";

export type ServiceGridItem = { href: string; title: string; short: string; icon: IconName; hasPage?: boolean };

/**
 * Premium boxed-card grid for services. Used on the home #services section and
 * the /services page. Pass `items` (e.g. from the DB) or it falls back to the
 * static site config — so the home page stays static and resilient.
 */
export function ServiceGrid({ items }: { items?: ServiceGridItem[] }) {
  const data: ServiceGridItem[] =
    items && items.length
      ? items
      : siteServices.map((s) => ({ href: s.href, title: s.title, short: s.short, icon: s.icon, hasPage: s.hasPage }));

  return (
    <div
      data-reveal-group
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {data.map((s, i) => (
        <Link
          key={s.href}
          href={s.href}
          className="group relative flex flex-col rounded-xl border border-line bg-white p-7 transition-colors duration-200 hover:border-teal/60 sm:p-8"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute right-5 top-3 select-none font-display text-5xl font-medium leading-none text-navy/[0.07]"
          >
            {String(i + 1).padStart(2, "0")}
          </span>
          <Icon name={s.icon} className="size-7 text-teal" />
          <h3 className="mt-6 font-display text-xl font-medium text-navy">{s.title}</h3>
          <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{s.short}</p>
          <span className="label-mono mt-6 inline-flex items-center gap-2 text-teal-ink">
            {s.hasPage === false ? "Enquire" : "Learn more"}
            <Icon name="arrow-right" className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      ))}
    </div>
  );
}
