import type { Metadata } from "next";
import Link from "next/link";
import { pick } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { getContent } from "@/lib/content";
import { SectionHeading } from "@/components/section-heading";
import { Tilt } from "@/components/tilt";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return { title: dict.meta.labsTitle, description: dict.labs.subtitle, alternates: { canonical: `/${locale}/labs` } };
}

export default async function LabsPage() {
  const [locale, dict, { labs }] = await Promise.all([getLocale(), getDictionary(), getContent()]);
  return (
    <div className="container-site py-14 md:py-20">
      <SectionHeading as="h1" eyebrow={dict.labs.eyebrow} title={dict.labs.title} subtitle={dict.labs.subtitle} />
      {labs.length ? (
        <ul className="mt-14 grid gap-6 md:grid-cols-2">
          {labs.map(lab => (
            <li key={lab.slug} className="depth-in">
              <Tilt className="h-full" max={4}>
                <Link href={`/${locale}/labs/${lab.slug}`} className="preserve panel group block h-full p-6 transition-colors hover:border-border-strong">
                  <div className="lift-sm">
                    <p className="tag">{lab.platform}{lab.done_on ? ` · ${lab.done_on.slice(0, 4)}` : ""}</p>
                    <h2 className="display mt-3 text-[1.75rem]">{pick(lab.title, locale)}</h2>
                    <p className="mt-2 text-[15px] text-muted">{pick(lab.summary, locale)}</p>
                    <p className="tag mt-4">{lab.tools.join(" · ")}</p>
                  </div>
                </Link>
              </Tilt>
            </li>
          ))}
        </ul>
      ) : (
        <div className="terminal mt-14 max-w-xl">
          <div className="terminal-bar"><span>$ ls ./labs</span><span>0</span></div>
          <p className="px-[18px] py-5 text-muted">{dict.labs.empty}<span aria-hidden="true" className="ml-1 inline-block h-4 w-2 translate-y-0.5 bg-accent" /></p>
        </div>
      )}
    </div>
  );
}
