import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminTitle } from "@/components/admin/admin-title";
import { requireAdmin } from "@/lib/admin/auth";
import { findCollection, newLabel } from "@/lib/admin/collections";
import { loadReferences, rowTitle } from "@/lib/admin/data";
import { moveRecord } from "../../actions";

export async function generateMetadata({ params }: PageProps<"/admin/[collection]">): Promise<Metadata> {
  const collection = findCollection((await params).collection);
  return { title: collection?.label ?? "Introuvable" };
}

export default async function CollectionPage({ params }: PageProps<"/admin/[collection]">) {
  const collection = findCollection((await params).collection);
  if (!collection) notFound();
  const admin = await requireAdmin();

  let query = admin.supabase.from(collection.table).select("*");
  if (collection.groupBy) query = query.order(collection.groupBy);
  const [{ data, error }, references] = await Promise.all([
    query.order("sort_order").order("id"),
    collection.groupBy ? loadReferences(admin, collection) : Promise.resolve({} as Awaited<ReturnType<typeof loadReferences>>),
  ]);
  if (error) throw new Error(`Lecture impossible : ${error.message}`);
  const rows = (data ?? []) as Record<string, unknown>[];

  // Regroupement (compétences par catégorie), dans l'ordre des catégories.
  const groupOptions = collection.groupBy ? references[collection.groupBy] ?? [] : [];
  const groups = collection.groupBy
    ? groupOptions.map(option => ({ title: option.label, rows: rows.filter(row => row[collection.groupBy!] === option.value) }))
    : [{ title: null as string | null, rows }];

  return (
    <div className="max-w-5xl">
      <AdminTitle
        title={collection.label}
        label={`${String(rows.length).padStart(2, "0")} élément${rows.length > 1 ? "s" : ""}`}
        description={collection.description}
        actions={<Link href={`/admin/${collection.key}/nouveau`} className="btn btn-primary">+ {newLabel(collection)}</Link>}
      />

      {rows.length === 0 ? (
        <div className="terminal max-w-xl">
          <div className="terminal-bar"><span>$ ls ./{collection.key}</span><span>0</span></div>
          <p className="px-4 py-5 text-muted">Rien pour l&apos;instant.<span aria-hidden="true" className="splash-caret ml-1 text-accent">_</span></p>
        </div>
      ) : (
        groups.map(group => (
          <section key={group.title ?? "tout"} className="mt-8 first:mt-0" aria-label={group.title ?? collection.label}>
            {group.title && (
              <h2 className="mono flex items-center justify-between bg-ink px-4 py-2.5 text-[12.5px] font-medium tracking-normal text-page uppercase">
                <span>{group.title}</span><span>{String(group.rows.length).padStart(2, "0")}</span>
              </h2>
            )}
            <ol className={`border-x-2 border-ink ${group.title ? "" : "border-t-2"}`}>
              {group.rows.map((row, index) => {
                const id = String(row.id);
                const publicPath = collection.publicPath?.(row);
                const title = rowTitle(collection, row);
                return (
                  <li key={id} className="group flex items-stretch border-b-2 border-ink transition-colors hover:bg-accent/8">
                    <div className="flex shrink-0 flex-col border-r-2 border-ink">
                      <MoveButton collectionKey={collection.key} id={id} direction={-1} disabled={index === 0} title={title} />
                      <MoveButton collectionKey={collection.key} id={id} direction={1} disabled={index === group.rows.length - 1} title={title} />
                    </div>
                    <span className="mono flex w-14 shrink-0 items-center justify-center text-[12.5px] text-accent">/{String(index + 1).padStart(2, "0")}</span>
                    <div className="flex min-w-0 flex-1 flex-col justify-center py-3 pr-3">
                      <Link href={`/admin/${collection.key}/${id}`} className="w-fit text-[1.15rem] leading-tight font-extrabold tracking-[-0.02em] uppercase hover:text-accent">
                        {title} <span aria-hidden="true" className="inline-block text-accent opacity-0 transition-[opacity,transform] group-hover:translate-x-1 group-hover:opacity-100">→</span>
                      </Link>
                      {collection.subtitle && <p className="mono mt-1 truncate text-[12px] text-muted uppercase">{collection.subtitle(row)}</p>}
                    </div>
                    {publicPath && <Link href={publicPath} target="_blank" className="mono flex shrink-0 items-center border-l-2 border-ink px-4 text-[12px] uppercase hover:bg-ink hover:text-page">Voir ↗</Link>}
                  </li>
                );
              })}
            </ol>
          </section>
        ))
      )}
    </div>
  );
}

function MoveButton({ collectionKey, id, direction, disabled, title }: { collectionKey: string; id: string; direction: -1 | 1; disabled: boolean; title: string }) {
  return (
    <form action={moveRecord.bind(null, collectionKey, id, direction)} className="flex-1">
      <button type="submit" disabled={disabled} className={`mono grid h-full min-h-7 w-11 place-items-center text-[13px] transition-colors hover:bg-ink hover:text-page disabled:pointer-events-none disabled:opacity-25 ${direction === 1 ? "border-t-2 border-ink" : ""}`} aria-label={`${direction === -1 ? "Monter" : "Descendre"} « ${title} »`}>
        <span aria-hidden="true">{direction === -1 ? "↑" : "↓"}</span>
      </button>
    </form>
  );
}
