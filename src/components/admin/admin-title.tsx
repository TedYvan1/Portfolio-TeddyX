import Link from "next/link";
import type { ReactNode } from "react";

/**
 * En-tête de page de l'admin, au style du site : lien de retour et libellé en mono,
 * titre en capitales très grasses, filet noir, description ; actions alignées à droite.
 */
export function AdminTitle({ title, label, description, back, actions }: { title: string; label?: string; description?: ReactNode; back?: { href: string; label: string }; actions?: ReactNode }) {
  return (
    <header className="mb-10">
      {back && <Link href={back.href} className="mono inline-flex min-h-11 items-center text-[12.5px] uppercase hover:text-accent">← {back.label}</Link>}
      {label && !back && <p className="eyebrow">{label}</p>}
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b-2 border-ink pb-4">
        <h1 className="display text-[clamp(2.2rem,5vw,3.8rem)] [overflow-wrap:anywhere]">{title}</h1>
        {actions && <div className="flex flex-wrap items-center gap-3 pb-1">{actions}</div>}
      </div>
      {description && <p className="mt-4 max-w-[60ch] text-muted">{description}</p>}
    </header>
  );
}
