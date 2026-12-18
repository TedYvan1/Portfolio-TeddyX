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

/** Pied de page : identité, liens, retour en haut. */
export async function SiteFooter({ locale, dict, profile }: { locale: Locale; dict: Dictionary; profile: Profile }) {
  const year = await currentYear();
  const links = [
    { label: "GitHub", href: profile.github_url },
    { label: "LinkedIn", href: profile.linkedin_url },
    { label: "Email", href: `mailto:${profile.email}` },
    { label: "CV", href: mediaUrl(profile.cv_path) },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));

  return (
    <footer className="mt-32 border-t border-border">
      <div className="container-site grid gap-8 py-10 md:grid-cols-[1.3fr_1fr_auto] md:items-center">
        <Link href={`/${locale}`} className="flex items-center gap-4">
          <LogoMark size={40} />
          <span>
            <span className="block font-medium">{profile.display_name}</span>
            <span className="block text-[15px] text-muted">{pick(profile.role, locale)} · {profile.location}</span>
          </span>
        </Link>
        <ul className="flex flex-wrap gap-x-6">
          {links.map(link => (
            <li key={link.label}>
              <a href={link.href} className="mono inline-flex min-h-11 items-center text-[13px] text-muted hover:text-foreground" {...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                {link.label} ↗
              </a>
            </li>
          ))}
        </ul>
        <div className="mono flex flex-col gap-1 text-[13px] text-muted md:items-end">
          <a href="#top" className="inline-flex min-h-11 items-center text-foreground hover:text-accent">↑ {dict.footer.top}</a>
          <p>© {year} {profile.display_name}. {dict.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}
