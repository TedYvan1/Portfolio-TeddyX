"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { LogoMark } from "./logo";
import { ThemeToggle } from "./theme-toggle";

type Props = { locale: Locale; nav: Dictionary["nav"]; theme: Dictionary["theme"] };

/** En-tête collant : logo, quatre entrées, langue, thème, et l'appel à me contacter. */
export function SiteHeader({ locale, nav, theme }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const other: Locale = locale === "fr" ? "en" : "fr";
  // Même page dans l'autre langue : on remplace seulement le premier segment.
  const switchHref = pathname.replace(/^\/(fr|en)(?=\/|$)/, `/${other}`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: `/${locale}/projects`, label: nav.projects },
    { href: `/${locale}/labs`, label: nav.labs },
    { href: `/${locale}/parcours`, label: nav.journey },
    { href: `/${locale}#contact`, label: nav.contact },
  ];
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header style={{ viewTransitionName: "site-header" }} className={`sticky top-0 z-50 border-b transition-colors duration-200 ${scrolled || open ? "border-border bg-page/95 backdrop-blur-sm" : "border-transparent"}`}>
      {/* Barre de lecture : avance avec le défilement de la page */}
      <span aria-hidden="true" className="read-progress pointer-events-none absolute inset-x-0 -bottom-px h-px bg-accent" />
      <div className="container-site flex h-[68px] items-center justify-between gap-3">
        <Link href={`/${locale}`} className="flex items-center gap-3">
          <LogoMark />
          <span className="mono hidden text-[15px] font-medium sm:inline">ted@kamanan<span className="text-accent">:~$</span></span>
        </Link>

        <nav aria-label={locale === "fr" ? "Navigation principale" : "Main navigation"} className="hidden items-center gap-8 text-[15px] md:flex">
          {links.map(link => (
            <Link key={link.href} href={link.href} className={`inline-flex min-h-11 items-center transition-colors hover:text-foreground ${isCurrent(link.href) ? "text-foreground" : "text-muted"}`} aria-current={isCurrent(link.href) ? "page" : undefined}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link href={switchHref} hrefLang={other} lang={other} className="mono inline-flex h-11 items-center px-2 text-[13px] whitespace-nowrap text-muted hover:text-foreground" aria-label={`${nav.language} : ${nav.switchTo}`}>
            <span className="text-foreground">{locale.toUpperCase()}</span>&nbsp;/&nbsp;{other.toUpperCase()}
          </Link>
          <ThemeToggle t={theme} />
          <Link href={`/${locale}#contact`} className="btn btn-primary ml-2 hidden min-h-10 px-4 md:inline-flex">{nav.cta}</Link>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-(--radius) border border-border md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? nav.closeMenu : nav.openMenu}
            onClick={() => setOpen(value => !value)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label={locale === "fr" ? "Navigation mobile" : "Mobile navigation"} className="menu-in container-site grid pb-6 md:hidden">
          {links.map((link, index) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="flex items-baseline gap-4 border-b border-border py-4" aria-current={isCurrent(link.href) ? "page" : undefined}>
              <span className="mono text-[13px] text-accent">{String(index + 1).padStart(2, "0")}</span>
              <span className="text-lg font-medium">{link.label}</span>
            </Link>
          ))}
          <Link href={`/${locale}#contact`} onClick={() => setOpen(false)} className="btn btn-primary mt-5">{nav.cta}</Link>
        </nav>
      )}
    </header>
  );
}
