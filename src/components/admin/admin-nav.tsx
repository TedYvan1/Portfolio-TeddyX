"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string };

/**
 * Navigation de l'admin : entrées numérotées en mono, la page courante en bleu,
 * un aplat noir qui balaie l'entrée au survol. Colonne sur grand écran, bande défilante sur mobile.
 */
export function AdminNav({ groups }: { groups: { title: string; items: NavItem[] }[] }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
  let rank = 0;

  return (
    <nav aria-label="Administration" className="flex gap-0 overflow-x-auto border-ink lg:block lg:overflow-visible lg:py-4">
      {groups.map(group => (
        <div key={group.title} className="contents lg:mb-4 lg:block">
          <p className="mono hidden px-5 pb-2 text-[11.5px] text-muted uppercase lg:block">{group.title}</p>
          <ul className="contents lg:block">
            {group.items.map(item => {
              const active = isActive(item.href);
              const number = String(++rank).padStart(2, "0");
              return (
                <li key={item.href} className="shrink-0">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`admin-nav-link mono flex min-h-11 items-center gap-3 px-5 text-[12.5px] whitespace-nowrap uppercase ${active ? "bg-accent text-accent-foreground" : ""}`}
                  >
                    <span className={active ? "" : "text-muted"}>{number}</span>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
