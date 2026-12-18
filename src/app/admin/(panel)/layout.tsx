import Link from "next/link";
import { Suspense } from "react";
import { LogoMark } from "@/components/logo";
import { AdminNav } from "@/components/admin/admin-nav";
import { collections } from "@/lib/admin/collections";
import { requireAdmin } from "@/lib/admin/auth";
import { signOut } from "../actions";

const groups = [
  { title: "Général", items: [{ href: "/admin", label: "Tableau de bord" }, { href: "/admin/profil", label: "Profil" }, { href: "/admin/messages", label: "Messages" }] },
  { title: "Contenu", items: collections.map(collection => ({ href: `/admin/${collection.key}`, label: collection.label })) },
];

/**
 * Coquille de l'admin, au style « Signal » : colonne à filet noir avec le logo, la navigation numérotée
 * et le compte ; le contenu à droite. Statique (la navigation vient de la configuration),
 * seule la session est lue à la requête.
 */
export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="border-b-2 border-ink lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:overflow-y-auto lg:border-r-2 lg:border-b-0">
        <div className="flex items-center justify-between gap-4 border-b-2 border-ink px-5 py-4">
          <Link href="/admin" className="flex min-h-11 items-center gap-3" aria-label="Tableau de bord">
            <LogoMark size={22} />
            <span className="mono bg-ink px-2 py-0.5 text-[11.5px] text-page uppercase">Admin</span>
          </Link>
          <Link href="/" target="_blank" className="mono inline-flex min-h-11 items-center text-[12px] uppercase hover:text-accent lg:hidden">Site ↗</Link>
        </div>
        <AdminNav groups={groups} />
        <div className="mt-auto hidden border-t-2 border-ink px-5 py-5 lg:block">
          <Link href="/" target="_blank" className="mono inline-flex min-h-11 items-center text-[12.5px] uppercase hover:text-accent">Voir le site ↗</Link>
          <Suspense fallback={null}>
            <Account />
          </Suspense>
        </div>
      </aside>
      <main id="main" className="min-w-0 px-4 py-8 sm:px-8 lg:px-14 lg:py-12">
        <Suspense fallback={<p className="mono text-[13px] text-muted uppercase">Chargement…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}

async function Account() {
  const { user } = await requireAdmin();
  return (
    <form action={signOut} className="mt-3 grid gap-3">
      <p className="mono truncate text-[12px] text-muted" title={user.email}>{user.email}</p>
      <button type="submit" className="btn btn-secondary min-h-10 w-full text-[12.5px]">Se déconnecter</button>
    </form>
  );
}
