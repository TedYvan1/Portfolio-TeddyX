import type { Metadata } from "next";
import Link from "next/link";
import { AdminTitle } from "@/components/admin/admin-title";
import { CountUp } from "@/components/motion-text";
import { requireAdmin } from "@/lib/admin/auth";
import { collections } from "@/lib/admin/collections";
import { signOut } from "../actions";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function DashboardPage() {
  const { supabase, user } = await requireAdmin();
  const count = async (table: string, filter?: [string, boolean]) => {
    let query = supabase.from(table).select("*", { count: "exact", head: true });
    if (filter) query = query.eq(filter[0], filter[1]);
    return (await query).count ?? 0;
  };
  const [unread, drafts, ...totals] = await Promise.all([count("messages", ["read", false]), count("projects", ["published", false]), ...collections.map(collection => count(collection.table))]);

  const figures = [
    { href: "/admin/messages", value: unread, label: `message${unread > 1 ? "s" : ""} non lu${unread > 1 ? "s" : ""}`, alert: unread > 0 },
    { href: "/admin/projets", value: drafts, label: `projet${drafts > 1 ? "s" : ""} en brouillon`, alert: false },
  ];
  const rows = [
    ...collections.map((collection, index) => ({ href: `/admin/${collection.key}`, label: collection.label, description: collection.description, total: totals[index] as number | null })),
    { href: "/admin/profil", label: "Profil", description: "Nom, accroche, liens, photo et CV.", total: null },
  ];

  return (
    <div className="max-w-5xl">
      <AdminTitle title="Tableau de bord" label={user.email} />

      <div className="grid border-2 border-ink sm:grid-cols-2">
        {figures.map((figure, index) => (
          <Link key={figure.href} href={figure.href} className={`group relative p-6 transition-colors hover:bg-ink hover:text-page ${index ? "border-t-2 border-ink sm:border-t-0 sm:border-l-2" : ""}`}>
            <p className="text-[clamp(3rem,6vw,4.5rem)] leading-none font-black tracking-[-0.05em] tabular-nums">
              <CountUp value={String(figure.value).padStart(2, "0")} />
              {figure.alert && <span aria-hidden="true" className="ml-2 inline-block h-3 w-3 animate-pulse bg-accent align-top" />}
            </p>
            <p className="mono mt-3 flex items-center justify-between text-[12.5px] uppercase">
              {figure.label}
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
            </p>
          </Link>
        ))}
      </div>

      <h2 className="mono mt-14 flex items-center justify-between bg-ink px-4 py-2.5 text-[12.5px] font-medium tracking-normal text-page uppercase">
        <span>Contenu</span><span>{String(rows.length).padStart(2, "0")}</span>
      </h2>
      <ul className="border-x-2 border-ink">
        {rows.map((row, index) => (
          <li key={row.href}>
            <Link href={row.href} className="prow group grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-x-4 border-b-2 border-ink px-4 py-4">
              <span className="mono prow-soft text-[12.5px] text-accent">/{String(index + 1).padStart(2, "0")}</span>
              <span className="min-w-0">
                <span className="prow-title block text-[1.25rem] leading-tight font-extrabold tracking-[-0.02em] uppercase">{row.label}</span>
                <span className="prow-soft block truncate text-[14px] text-muted">{row.description}</span>
              </span>
              <span className="mono prow-soft text-[13px] tabular-nums">{row.total !== null ? String(row.total).padStart(2, "0") : "→"}</span>
            </Link>
          </li>
        ))}
      </ul>

      <form action={signOut} className="mt-12 lg:hidden">
        <button type="submit" className="btn btn-secondary">Se déconnecter</button>
      </form>
    </div>
  );
}
