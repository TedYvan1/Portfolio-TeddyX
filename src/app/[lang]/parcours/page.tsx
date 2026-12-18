import type { Metadata } from "next";
import { pick } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { getContent, mediaUrl } from "@/lib/content";
import { SectionHeading } from "@/components/section-heading";
import { Tilt } from "@/components/tilt";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return { title: dict.meta.journeyTitle, description: dict.journey.title, alternates: { canonical: `/${locale}/parcours` } };
}

/** Parcours : le profil, la formation, les certifications, puis la façon de travailler. */
export default async function JourneyPage() {
  const [locale, dict, content] = await Promise.all([getLocale(), getDictionary(), getContent()]);
  const { profile, educations, certifications, languages, strengths, principles } = content;
  const cvUrl = mediaUrl(profile.cv_path);

  return (
    <div className="container-site py-14 md:py-20">
      {/* Profil */}
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end">
        <div>
          <SectionHeading as="h1" eyebrow={dict.journey.eyebrow} title={dict.journey.title} />
          <p className="mt-6 max-w-[60ch] text-lg text-foreground/85">{pick(profile.bio, locale)}</p>
          {cvUrl && <a href={cvUrl} target="_blank" rel="noreferrer" className="btn btn-secondary mt-8">{dict.hero.cv} ↓</a>}
        </div>
        <div className="grid gap-6">
          {strengths.length > 0 && (
            <div>
              <h2 className="mono text-[12.5px] tracking-wider text-muted uppercase">{dict.about.strengths}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {strengths.map(item => <li key={pick(item.label, "fr")} className="chip">{pick(item.label, locale)}</li>)}
              </ul>
            </div>
          )}
          {languages.length > 0 && (
            <div>
              <h2 className="mono text-[12.5px] tracking-wider text-muted uppercase">{dict.about.languages}</h2>
              <dl className="mt-3 border-t border-border">
                {languages.map(item => (
                  <div key={pick(item.name, "fr")} className="flex justify-between gap-4 border-b border-border py-2.5">
                    <dt>{pick(item.name, locale)}</dt>
                    <dd className="mono text-[13px] text-muted">{pick(item.level, locale)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Formation : une ligne de temps verticale */}
      {educations.length > 0 && (
        <section className="pt-24 md:pt-32" aria-labelledby="education-title">
          <SectionHeading id="education-title" index={1} eyebrow={dict.journey.education} title={dict.about.title} />
          <ol className="relative mt-12 grid gap-4 border-l border-border pl-8 md:pl-10">
            {educations.map((item, index) => (
              <li key={pick(item.title, "fr")} className="depth-in relative">
                <span aria-hidden="true" className={`absolute top-6 -left-[calc(2rem+5px)] h-2.5 w-2.5 rounded-full md:-left-[calc(2.5rem+5px)] ${index === 0 ? "bg-accent" : "border border-border-strong bg-page"}`} />
                <Tilt max={3}>
                  <div className="preserve panel grid gap-2 p-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8">
                    <div className="lift-sm">
                      <h3 className="display text-[1.5rem]">{pick(item.title, locale)}</h3>
                      <p className="mt-1 text-muted">{item.institution}{item.location ? ` · ${item.location}` : ""}</p>
                      {pick(item.description, locale) && <p className="mt-3 text-[15px]">{pick(item.description, locale)}</p>}
                    </div>
                    <p className="mono text-[13px] text-accent">{pick(item.period, locale)}</p>
                  </div>
                </Tilt>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <section className="pt-24 md:pt-32" aria-labelledby="certifications-title">
          <SectionHeading id="certifications-title" index={2} eyebrow={dict.journey.certifications} title={dict.journey.certifications} />
          <ul className="mt-10 border-t border-border">
            {certifications.map(item => (
              <li key={pick(item.title, "fr")} className="grid grid-cols-[64px_minmax(0,1fr)] gap-4 border-b border-border py-5 sm:grid-cols-[80px_minmax(0,1fr)_auto] sm:items-baseline">
                <span className="mono text-[14px] text-accent">{item.year ?? "—"}</span>
                <span>
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noreferrer" className="link-underline text-lg font-medium">{pick(item.title, locale)} ↗</a>
                  ) : (
                    <span className="text-lg font-medium">{pick(item.title, locale)}</span>
                  )}
                  <span className="block text-[15px] text-muted">{item.issuer}</span>
                </span>
                <span className="tag col-start-2 sm:col-start-auto">{pick(item.kind, locale)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Façon de travailler */}
      {principles.length > 0 && (
        <section className="pt-24 md:pt-32" aria-labelledby="principles-title">
          <SectionHeading id="principles-title" index={3} eyebrow={dict.about.eyebrow} title={dict.seeking.title} />
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((principle, index) => (
              <li key={pick(principle.title, "fr")} className="depth-in h-full">
                <Tilt className="h-full" max={5}>
                  <div className="preserve panel h-full p-6">
                    <span aria-hidden="true" className="mono text-[13px] text-accent">{String(index + 1).padStart(2, "0")}</span>
                    <div className="lift-sm">
                      <h3 className="display mt-4 text-[1.4rem]">{pick(principle.title, locale)}</h3>
                      <p className="mt-2 text-[15px] text-muted">{pick(principle.body, locale)}</p>
                    </div>
                  </div>
                </Tilt>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
