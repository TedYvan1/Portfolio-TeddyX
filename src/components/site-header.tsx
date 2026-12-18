"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { LogoMark } from "./logo";
import { ThemeToggle } from "./theme-toggle";

type Props = { locale: Locale; nav: Dictionary["nav"]; theme: Dictionary["theme"] };

/** En-tête « Signal » : logo, entrées numérotées en mono, langue, thème, et le bloc noir d'appel. */
export function SiteHeader({ locale, nav, theme }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const other: Locale = locale === "fr" ? "en" : "fr";
  // Même page dans l'autre langue : on remplace seulement le premier segment.
  const switchHref = pathname.replace(/^\/(fr|en)(?=\/|$)/, `/${other}`);

  const links = [
    { href: `/${locale}/projects`, label: nav.projects },
    { href: `/${locale}/labs`, label: nav.labs },
    { href: `/${locale}/parcours`, label: nav.journey },
    { href: `/${locale}#contact`, label: nav.contact },
  ];
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const num = (index: number) => `(${String(index + 1).padStart(2, "0")})`;

  return (
    <header style={{ viewTransitionName: "site-header" }} className="sticky top-0 z-50 border-b-2 border-ink bg-page">
      {/* Barre de lecture : avance avec le défilement de la page */}
      <span aria-hidden="true" className="read-progress pointer-events-none absolute inset-x-0 -bottom-[2px] h-[2px] bg-accent" />
      <div className="container-site flex h-16 items-center justify-between gap-3">
        <Link href={`/${locale}`} className="inline-flex min-h-11 items-center" aria-label="Ted Yvan Kamanan">
          <LogoMark />
        </Link>

        <nav aria-label={locale === "fr" ? "Navigation principale" : "Main navigation"} className="mono hidden items-center gap-7 text-[13px] uppercase lg:flex">
          {links.map((link, index) => (
            <Link key={link.href} href={link.href} className={`inline-flex min-h-11 items-center gap-1.5 hover:text-accent ${isCurrent(link.href) ? "text-accent" : ""}`} aria-current={isCurrent(link.href) ? "page" : undefined}>
              <span className="text-muted">{num(index)}</span>{link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link href={switchHref} hrefLang={other} lang={other} className="mono inline-flex h-11 items-center px-2 text-[13px] whitespace-nowrap text-muted hover:text-foreground" aria-label={`${nav.language} : ${nav.switchTo}`}>
            <span className="text-foreground">{locale.toUpperCase()}</span>&nbsp;/&nbsp;{other.toUpperCase()}
          </Link>
          <ThemeToggle t={theme} />
          <Link href={`/${locale}#contact`} className="btn btn-ink ml-2 hidden min-h-11 px-4 text-[12.5px] lg:inline-flex">
            {nav.cta} <span aria-hidden="true" className="text-ok">●</span>
          </Link>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center border-2 border-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? nav.closeMenu : nav.openMenu}
            onClick={() => setOpen(value => !value)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 7h18M3 12h18M3 17h18" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label={locale === "fr" ? "Navigation mobile" : "Mobile navigation"} className="menu-in container-site grid border-t-2 border-ink pb-6 lg:hidden">
          {links.map((link, index) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="flex items-baseline gap-4 border-b-2 border-ink py-4" aria-current={isCurrent(link.href) ? "page" : undefined}>
              <span className="mono text-[13px] text-accent">{num(index)}</span>
              <span className="display text-[2.4rem]">{link.label}</span>
            </Link>
          ))}
          <Link href={`/${locale}#contact`} onClick={() => setOpen(false)} className="btn btn-primary mt-5">{nav.cta}</Link>
        </nav>
      )}
    </header>
  );
}
