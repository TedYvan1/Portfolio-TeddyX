import Link from "next/link";
import { cacheLife } from "next/cache";
import type { Locale } from "@/i18n/config";
import { pick } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { mediaUrl } from "@/lib/content";
import type { Profile } from "@/lib/types";
import { LogoMark } from "./logo";

// L'heure courante est interdite au rendu statique : l'année passe par une fonction mise en cache.
async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/** Pied de page : identité, liens, retour en haut, sur un filet noir. */
export async function SiteFooter({ locale, dict, profile }: { locale: Locale; dict: Dictionary; profile: Profile }) {
  const year = await currentYear();
  const links = [
    { label: "GitHub", href: profile.github_url },
    { label: "LinkedIn", href: profile.linkedin_url },
    { label: "Email", href: `mailto:${profile.email}` },
    { label: "CV", href: mediaUrl(profile.cv_path) },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));

  return (
    <footer className="mt-32 border-t-2 border-ink">
      <div className="container-site mono grid gap-6 py-8 text-[12.5px] uppercase md:grid-cols-[1fr_auto_auto] md:items-center md:gap-10">
        <Link href={`/${locale}`} className="flex items-center gap-4 normal-case">
          <LogoMark size={22} />
          <span className="mono text-[12.5px] text-muted uppercase">{pick(profile.role, locale)} · {profile.location}</span>
        </Link>
        <ul className="flex flex-wrap gap-x-6">
          {links.map(link => (
            <li key={link.label}>
              <a href={link.href} className="inline-flex min-h-11 items-center hover:text-accent" {...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                {link.label} ↗
              </a>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-1 md:items-end">
          <a href="#top" className="inline-flex min-h-11 items-center hover:text-accent">↑ {dict.footer.top}</a>
          <p className="text-muted">© {year} {profile.display_name}</p>
        </div>
      </div>
    </footer>
  );
}
