import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminTitle } from "@/components/admin/admin-title";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { RecordForm } from "@/components/admin/record-form";
import { requireAdmin } from "@/lib/admin/auth";
import { findCollection } from "@/lib/admin/collections";
import { loadReferences, rowTitle } from "@/lib/admin/data";
import { deleteRecord, saveRecord } from "../../../actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Partagé par generateMetadata et la page : la fiche n'est lue qu'une fois par requête.
const loadRecord = cache(async (key: string, id: string) => {
  const collection = findCollection(key);
  if (!collection || !UUID.test(id)) notFound();
  const admin = await requireAdmin();
  const { data } = await admin.supabase.from(collection.table).select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return { admin, collection, id, row: data as Record<string, unknown> };
});

async function load(params: PageProps<"/admin/[collection]/[id]">["params"]) {
  const { collection: key, id } = await params;
  return loadRecord(key, id);
}

export async function generateMetadata({ params }: PageProps<"/admin/[collection]/[id]">): Promise<Metadata> {
  const { collection, row } = await load(params);
  return { title: rowTitle(collection, row) };
}

export default async function EditRecordPage({ params, searchParams }: PageProps<"/admin/[collection]/[id]">) {
  const { admin, collection, id, row } = await load(params);
  const [references, { cree }] = await Promise.all([loadReferences(admin, collection), searchParams]);
  const publicPath = collection.publicPath?.(row);
  const title = rowTitle(collection, row);

  return (
    <div className="max-w-5xl">
      <AdminTitle
        title={title}
        back={{ href: `/admin/${collection.key}`, label: collection.label }}
        actions={publicPath && <Link href={publicPath} target="_blank" className="btn btn-secondary">Voir sur le site ↗</Link>}
      />
      {cree && <p role="status" className="mono mb-8 flex items-center gap-3 bg-accent px-4 py-3 text-[12.5px] text-accent-foreground uppercase"><span aria-hidden="true">✓</span>C&apos;est créé. Tu peux continuer à compléter la fiche.</p>}

      <RecordForm fields={collection.fields} values={row} references={references} action={saveRecord.bind(null, collection.key, id)} />

      <section className="mt-16 border-2 border-danger" aria-labelledby="danger-title">
        <h2 id="danger-title" className="mono bg-danger px-4 py-2.5 text-[12.5px] font-medium tracking-normal text-white uppercase">Zone dangereuse</h2>
        <p className="px-4 pt-4 text-[15px] text-muted">Définitif : l&apos;élément et ses fichiers sont effacés.</p>
        <form action={deleteRecord.bind(null, collection.key, id)} className="p-4">
          <ConfirmButton message={`Supprimer « ${title} » ? Cette action est définitive.`}>Supprimer définitivement</ConfirmButton>
        </form>
      </section>
    </div>
  );
}
