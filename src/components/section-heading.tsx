import { Scramble } from "./motion-text";

/** En-tête de section : « 01 / Projets » qui se décode à l'arrivée, le titre, un sous-titre facultatif. */
export function SectionHeading({ eyebrow, title, subtitle, id, index, as: Heading = "h2" }: { eyebrow: string; title: string; subtitle?: string; id?: string; index?: number; as?: "h1" | "h2" }) {
  return (
    <div className="max-w-3xl">
      <p className="eyebrow"><Scramble text={`${index !== undefined ? `${String(index).padStart(2, "0")} / ` : ""}${eyebrow}`} /></p>
      <Heading id={id} className={`display mt-3 ${Heading === "h1" ? "text-[clamp(2.6rem,6vw,4.4rem)]" : "text-[clamp(2rem,4.4vw,2.9rem)]"}`}>
        {title}
      </Heading>
      {subtitle && <p className="mt-4 max-w-[56ch] text-lg text-muted">{subtitle}</p>}
    </div>
  );
}
