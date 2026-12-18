import { Scramble } from "./motion-text";

/**
 * En-tête de section « Signal » : un mot géant en capitales, à droite « (01) — libellé »
 * qui se décode à l'arrivée, un filet noir dessous, puis une phrase facultative.
 */
export function SectionHeading({ title, eyebrow, subtitle, id, index, as: Heading = "h2" }: { title: string; eyebrow?: string; subtitle?: string; id?: string; index?: number; as?: "h1" | "h2" }) {
  const label = [index !== undefined ? `(${String(index).padStart(2, "0")})` : "", eyebrow].filter(Boolean).join(" — ");
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b-2 border-ink pb-4">
        <Heading id={id} className={`display ${Heading === "h1" ? "text-[clamp(3.2rem,9vw,8rem)]" : "text-[clamp(2.8rem,6.4vw,5.5rem)]"}`}>
          {title}
        </Heading>
        {label && <p className="eyebrow pb-1"><Scramble text={label} /></p>}
      </div>
      {subtitle && <p className="mt-6 max-w-[40ch] text-[clamp(1.25rem,2vw,1.6rem)] leading-snug font-medium tracking-[-0.015em]">{subtitle}</p>}
    </div>
  );
}
