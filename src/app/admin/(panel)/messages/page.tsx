import type { Metadata } from "next";
import { AdminTitle } from "@/components/admin/admin-title";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { requireAdmin } from "@/lib/admin/auth";
import { deleteMessage, setMessageRead } from "../../actions";

export const metadata: Metadata = { title: "Messages" };

type Message = { id: string; name: string; email: string; subject: string; body: string; locale: string; read: boolean; created_at: string };

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Abidjan" });

export default async function MessagesPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("messages").select("id,name,email,subject,body,locale,read,created_at").order("read").order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error(`Lecture impossible : ${error.message}`);
  const messages = (data ?? []) as Message[];
  const unread = messages.filter(message => !message.read).length;

  return (
    <div className="max-w-5xl">
      <AdminTitle
        title="Messages"
        label={`${String(unread).padStart(2, "0")} non lu${unread > 1 ? "s" : ""}`}
        description={messages.length === 0 ? "Aucun message pour l'instant." : `${messages.length} message${messages.length > 1 ? "s" : ""}, dont ${unread} non lu${unread > 1 ? "s" : ""}.`}
      />

      {messages.length > 0 && (
        <ol className="border-x-2 border-t-2 border-ink">
          {messages.map(message => (
            <li key={message.id} className="border-b-2 border-ink">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-4 transition-colors hover:bg-accent/8 group-open:bg-ink group-open:text-page [&::-webkit-details-marker]:hidden">
                  <span aria-hidden="true" className={`h-3 w-3 shrink-0 ${message.read ? "border-2 border-current opacity-40" : "bg-accent"}`} />
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-[1.05rem] ${message.read ? "font-medium" : "font-extrabold"}`}>
                      {message.subject}
                      {!message.read && <span className="sr-only"> (non lu)</span>}
                    </span>
                    <span className="mono block truncate text-[12px] uppercase opacity-70">{message.name} · {message.email}</span>
                  </span>
                  <time dateTime={message.created_at} className="mono hidden shrink-0 text-[12px] uppercase opacity-70 sm:block">{dateFormat.format(new Date(message.created_at))}</time>
                  <span aria-hidden="true" className="mono shrink-0 text-[14px] transition-transform group-open:rotate-45">+</span>
                </summary>

                <div className="border-t-2 border-ink px-4 py-6 sm:pl-11">
                  <time dateTime={message.created_at} className="mono mb-3 block text-[12px] text-muted uppercase sm:hidden">{dateFormat.format(new Date(message.created_at))}</time>
                  <p className="max-w-prose text-[16px] leading-7 whitespace-pre-line">{message.body}</p>
                  <p className="mono mt-4 text-[12px] text-muted uppercase">Écrit en {message.locale === "en" ? "anglais" : "français"}</p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`} className="btn btn-primary">Répondre →</a>
                    <form action={setMessageRead.bind(null, message.id, !message.read)}>
                      <button type="submit" className="btn btn-secondary">{message.read ? "Marquer non lu" : "Marquer lu"}</button>
                    </form>
                    <form action={deleteMessage.bind(null, message.id)}>
                      <ConfirmButton message={`Supprimer le message de ${message.name} ?`}>Supprimer</ConfirmButton>
                    </form>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
