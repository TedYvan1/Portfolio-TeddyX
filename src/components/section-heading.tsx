import { Scramble } from "./motion-text";
import { Reveal } from "./reveal";

/** Découpe un titre en mots puis en lettres, chacune avec son rang (--i) pour la cascade. */
function Letters({ text }: { text: string }) {
  let rank = 0;
  return text.split(" ").map((word, wordIndex) => (
    <span key={`${word}-${wordIndex}`}>
      {wordIndex > 0 && " "}
      <span className="reveal-word">
        {[...word].map((char, charIndex) => (
          <span key={charIndex} className="reveal-ch" style={{ ["--i" as string]: rank++ }}>{char}</span>
        ))}
      </span>
    </span>
  ));
}

/**
 * En-tête de section « Signal » : un mot géant en capitales dont les lettres montent une à une
 * à l'arrivée à l'écran, à droite « (01) — libellé » qui se décode, et un filet noir qui se trace.
 */
export function SectionHeading({ title, eyebrow, subtitle, id, index, as: Heading = "h2" }: { title: string; eyebrow?: string; subtitle?: string; id?: string; index?: number; as?: "h1" | "h2" }) {
  const label = [index !== undefined ? `(${String(index).padStart(2, "0")})` : "", eyebrow].filter(Boolean).join(" — ");
  return (
    <Reveal>
      <div className="reveal-rule flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-4">
        <Heading id={id} aria-label={title} className={`display ${Heading === "h1" ? "text-[clamp(3.2rem,9vw,8rem)]" : "text-[clamp(2.8rem,6.4vw,5.5rem)]"}`}>
          <span aria-hidden="true"><Letters text={title} /></span>
        </Heading>
        {label && <p className="eyebrow pb-1"><Scramble text={label} /></p>}
      </div>
      {subtitle && <p className="reveal-fade mt-6 max-w-[40ch] text-[clamp(1.25rem,2vw,1.6rem)] leading-snug font-medium tracking-[-0.015em]">{subtitle}</p>}
    </Reveal>
  );
}
