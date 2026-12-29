import { Icon } from "@/components/ui/Icon";

/** Direct link to a pre-built .pptx in /public/downloads (built by `npm run decks`). */
export function DeckDownload({
  href,
  label = "Download PowerPoint",
  size = "md",
  className = "",
}: {
  href: string;
  label?: string;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <a
      href={href}
      download
      className={`group inline-flex items-center justify-center gap-2.5 rounded-full bg-navy ${size === "sm" ? "px-5 py-2.5 text-sm" : "px-6 py-3 text-[0.95rem]"} font-medium tracking-tight text-white transition-colors duration-200 hover:bg-navy-deep ${className}`}
    >
      <Icon name="download" className="size-4 transition-transform duration-200 group-hover:translate-y-0.5" />
      {label}
      <span className="rounded-full bg-white/15 px-2 py-0.5 text-[0.68rem] font-semibold tracking-[0.08em]">PPTX</span>
    </a>
  );
}
