import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/dictionaries";

/** 404 : un traceroute qui n'aboutit pas. */
export default async function NotFound() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <div className="container-site grid min-h-[60vh] content-center py-16 md:py-24">
      <p className="eyebrow">404</p>
      <h1 className="display mt-3 text-[clamp(2.6rem,6vw,4.4rem)]">{dict.notFound.title}</h1>
      <p className="mt-3 max-w-[48ch] text-lg text-muted">{dict.notFound.text}</p>
      <div className="terminal mt-10 max-w-md">
        <div className="terminal-bar"><span>$ traceroute page</span><span>404</span></div>
        <ol className="grid gap-1 px-[18px] py-4">
          <li className="grid grid-cols-[18px_1fr] gap-3"><span className="text-subtle">1</span><span>/{locale}</span></li>
          <li className="grid grid-cols-[18px_1fr] gap-3"><span className="text-subtle">2</span><span className="text-subtle">* * *</span></li>
          <li className="grid grid-cols-[18px_1fr] gap-3 text-danger"><span>3</span><span>host unreachable</span></li>
        </ol>
      </div>
      <Link href={`/${locale}`} className="btn btn-ink mt-10 w-fit">← {dict.notFound.back}</Link>
    </div>
  );
}
