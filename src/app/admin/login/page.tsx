import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoMark } from "@/components/logo";
import { LoginForm } from "@/components/admin/login-form";
import { supabaseEnv } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Connexion" };

/** Connexion, au style du site : un bandeau noir « ADMIN. » à gauche, le formulaire à droite. */
export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const configured = Boolean(supabaseEnv());

  return (
    <main className="grid min-h-svh lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <section aria-hidden="true" className="relative flex flex-col justify-between overflow-hidden bg-ink p-6 text-page sm:p-10">
        <div className="splash-grid opacity-30" />
        <p className="mono relative text-[12.5px] uppercase">$ sudo -u ted admin<span className="splash-caret text-accent">_</span></p>
        <p className="pop-title relative mt-16 text-[clamp(4rem,12vw,10rem)] !text-page">Admin<span className="text-accent">.</span></p>
        <p className="mono relative mt-6 text-[12px] text-page/70 uppercase">Projets · Labs · Parcours · Messages</p>
      </section>

      <section className="flex items-center px-4 py-14 sm:px-10">
        <div className="w-full max-w-sm">
          <Link href="/" className="inline-flex min-h-11 items-center gap-3">
            <LogoMark size={22} />
            <span className="mono text-[12px] text-muted uppercase">← Retour au site</span>
          </Link>
          <h1 className="display mt-8 border-b-2 border-ink pb-4 text-[clamp(2.2rem,4vw,3rem)]">Connexion</h1>

          {configured ? (
            <>
              <Suspense fallback={null}>
                <Refused searchParams={searchParams} />
              </Suspense>
              <LoginForm />
            </>
          ) : (
            <div className="mt-6 border-2 border-ink">
              <p className="mono bg-ink px-4 py-2 text-[12px] text-page uppercase">Supabase n&apos;est pas encore configuré</p>
              <div className="grid gap-3 p-4 text-[15px] leading-7 text-muted">
                <p>
                  Ajoute <code className="mono text-[13px] text-foreground">NEXT_PUBLIC_SUPABASE_URL</code> et <code className="mono text-[13px] text-foreground">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> au fichier <code className="mono text-[13px] text-foreground">.env</code> (et sur Vercel), puis redémarre le serveur.
                </p>
                <p>Le site public fonctionne en attendant, avec le contenu de secours.</p>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

/** Renvoyé ici par requireAdmin : connecté, mais sans droits d'administration. */
async function Refused({ searchParams }: Pick<PageProps<"/admin/login">, "searchParams">) {
  const { refus } = await searchParams;
  if (!refus) return null;
  return <p role="alert" className="mono mt-5 border-2 border-danger px-3 py-2 text-[12.5px] text-danger uppercase">Ce compte n&apos;a pas accès à l&apos;administration.</p>;
}
