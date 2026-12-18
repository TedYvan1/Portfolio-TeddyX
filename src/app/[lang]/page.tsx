import { Fragment } from "react";
import Link from "next/link";
import { pick } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { getContent, mediaUrl } from "@/lib/content";
import { ProjectRow } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { ContactForm } from "@/components/contact-form";
import { NetworkScene } from "@/components/network-scene";
import { Cube } from "@/components/cube";
import { CountUp } from "@/components/motion-text";

/** Niveau d'une compétence en carrés : ■■□ pour 2 sur 3. */
const levelSquares = (level: number) => "■".repeat(level) + "□".repeat(3 - level);

/**
 * Accueil « Signal » : le nom en capitales géantes et le cube 3D, l'accroche et les chiffres,
 * le bandeau noir de la stack, les projets en lignes, la stack en grille, le parcours en liste,
 * puis le contact avec le réseau 3D.
 */
export default async function Home() {
  const [locale, dict, content] = await Promise.all([getLocale(), getDictionary(), getContent()]);
  const { profile, projects, skills, educations, certifications } = content;
  const cvUrl = mediaUrl(profile.cv_path);
  const ui = dict.ui;
  const words = profile.display_name.split(" ");
  const stack = [...new Set(skills.flatMap(category => category.skills.map(skill => skill.name)))];

  const stats = [
    { value: dict.stats.degrees, label: dict.stats.degreesLabel },
    { value: String(projects.length).padStart(2, "0"), label: dict.stats.projectsLabel },
    { value: String(certifications.length).padStart(2, "0"), label: dict.stats.certificationsLabel },
  ];

  // Parcours en deux listes datées bien séparées : le cursus académique, puis les certifications.
  const timelines = [
    {
      id: "education",
      title: dict.journey.education,
      items: educations.map(item => ({ when: pick(item.period, locale), what: pick(item.title, locale), where: `${item.institution}${item.location ? `, ${item.location}` : ""}`, url: null as string | null })),
    },
    {
      id: "certifications",
      title: dict.journey.certifications,
      items: certifications.map(item => ({ when: item.year ? String(item.year) : "—", what: pick(item.title, locale), where: `${item.issuer} · ${pick(item.kind, locale)}`, url: item.url })),
    },
  ].filter(list => list.items.length > 0);

  const socials = [
    { label: "GitHub", href: profile.github_url },
    { label: "LinkedIn", href: profile.linkedin_url },
    { label: dict.hero.cv, href: cvUrl },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));

  return (
    <>
      {/* ── Héros ─────────── */}
      <section className="container-site" aria-labelledby="hero-title">
        <div className="grid items-end gap-10 border-b-2 border-ink pt-12 pb-10 md:pt-14 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="hero-in mono text-[13px] uppercase">{pick(profile.role, locale)} — {profile.location}</p>
            <h1 id="hero-title" className="pop-title mt-6 text-[clamp(3.4rem,10.4vw,9.5rem)]">
              {words.map((word, index) => (
                <Fragment key={`${word}-${index}`}>
                  <span className="hero-mask"><span className="hero-word" style={{ ["--d" as string]: index }}>{word}{index === words.length - 1 && <span className="text-accent">.</span>}</span></span>{" "}
                </Fragment>
              ))}
            </h1>
          </div>
          <div className="hero-in hidden justify-items-center gap-14 pt-6 pb-2 md:grid" style={{ ["--d" as string]: 4 }}>
            <Cube faces={ui.cube} size={176} />
            <p className="mono text-[12px] text-muted uppercase">{ui.cubeCaption}</p>
          </div>
        </div>

        {/* Accroche, actions et chiffres */}
        <div className="grid gap-10 py-10 lg:grid-cols-2 lg:gap-14">
          <div className="hero-in" style={{ ["--d" as string]: 5 }}>
            <p className="max-w-[26ch] text-[clamp(1.6rem,2.8vw,2.3rem)] leading-[1.15] font-medium tracking-[-0.025em]">{pick(profile.headline, locale)}</p>
            <p className="mono mt-6 flex items-center gap-2.5 text-[13px] uppercase"><span className="dot-live animate-pulse" aria-hidden="true" />{ui.available} · {pick(profile.availability, locale)}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={`/${locale}/projects`} className="btn btn-primary">{dict.hero.primary} →</Link>
              {cvUrl && <a href={cvUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">{dict.hero.cv} ↓</a>}
            </div>
          </div>
          <dl className="hero-in grid grid-cols-3 self-start border-2 border-ink" style={{ ["--d" as string]: 6 }} aria-label={locale === "fr" ? "En chiffres" : "Key figures"}>
            {stats.map((stat, index) => (
              <div key={stat.label} className={`flex flex-col-reverse justify-end p-4 sm:p-5 ${index ? "border-l-2 border-ink" : ""}`}>
                <dt className="mono text-[11.5px] leading-snug uppercase">{stat.label}</dt>
                <dd className="mb-2 text-[clamp(2rem,4vw,3.2rem)] leading-none font-black tracking-[-0.05em]"><CountUp value={stat.value} /></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Bandeau noir : la stack qui défile ─────────── */}
      {stack.length > 0 && (
        <section className="marquee overflow-hidden bg-ink py-4 text-page" aria-label={ui.stack}>
          <ul className="marquee-track">
            {[...stack, ...stack].map((name, index) => (
              <li key={`${name}-${index}`} aria-hidden={index >= stack.length || undefined} className="mono flex items-center gap-7 pr-7 text-[clamp(1.1rem,2vw,1.4rem)] whitespace-nowrap uppercase">
                {name}<span aria-hidden="true" className="text-accent">✱</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ── (01) Projets ─────────── */}
      {projects.length > 0 && (
        <section id="projects" className="container-site scroll-mt-24 pt-24 md:pt-32" aria-labelledby="projects-title">
          <SectionHeading id="projects-title" index={1} title={dict.projects.eyebrow} eyebrow={ui.featured} />
          <div className="depth-in">
            {projects.map((project, index) => <ProjectRow key={project.slug} project={project} locale={locale} dict={dict} index={index} />)}
          </div>
          <Link href={`/${locale}/projects`} className="mono mt-6 inline-flex min-h-11 items-center text-[13px] uppercase hover:text-accent">{dict.projects.all} →</Link>
        </section>
      )}

      {/* ── (02) Stack ─────────── */}
      {skills.length > 0 && (
        <section id="skills" className="container-site scroll-mt-24 pt-24 md:pt-32" aria-labelledby="skills-title">
          <SectionHeading id="skills-title" index={2} title={ui.stack} eyebrow={dict.skills.eyebrow} />
          <div className="depth-in grid border-l-2 border-ink sm:grid-cols-2 lg:grid-cols-5">
            {skills.map(category => (
              <div key={pick(category.name, "fr")} className="border-r-2 border-b-2 border-ink p-6">
                <h3 className="mono text-[12.5px] font-medium tracking-normal text-accent uppercase">{pick(category.name, locale)}</h3>
                <ul className="mt-4 grid gap-2">
                  {category.skills.map(skill => (
                    <li key={skill.name} className="flex items-baseline justify-between gap-3 font-medium">
                      <span>{skill.name}</span>
                      <span className="mono flex-none text-[11px]" title={dict.skills.levels[skill.level - 1]}>
                        <span aria-hidden="true">{levelSquares(skill.level)}</span>
                        <span className="sr-only">{dict.skills.levels[skill.level - 1]}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mono mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[12px] uppercase">
            {dict.skills.levels.map((label, index) => <span key={label}><span aria-hidden="true">{levelSquares(index + 1)}</span> {label}</span>)}
          </p>
        </section>
      )}

      {/* ── (03) Parcours ─────────── */}
      <section className="container-site pt-24 md:pt-32" aria-labelledby="journey-title">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
          <div>
            <p className="eyebrow">(03) — {dict.journey.eyebrow}</p>
            <h2 id="journey-title" className="display mt-4 text-[clamp(2.8rem,6.4vw,5.5rem)]">{dict.journey.eyebrow}</h2>
            <p className="mt-6 max-w-[30ch] text-[clamp(1.2rem,1.8vw,1.45rem)] leading-snug font-medium">{dict.journey.title}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/${locale}/parcours`} className="btn btn-ink">{ui.journeyAll} →</Link>
              <Link href={`/${locale}/labs`} className="btn btn-secondary">{dict.labs.eyebrow} →</Link>
            </div>
          </div>
          <div className="grid gap-10">
            {timelines.map(list => (
              <div key={list.id} className="depth-in">
                <h3 id={`home-${list.id}`} className="mono flex items-center justify-between bg-ink px-4 py-2.5 text-[13px] font-medium tracking-normal text-page uppercase">
                  <span>{list.title}</span>
                  <span>{String(list.items.length).padStart(2, "0")}</span>
                </h3>
                <ol aria-labelledby={`home-${list.id}`} className="border-x-2 border-ink">
                  {list.items.map(item => (
                    <li key={`${item.when}-${item.what}`} className="mono grid gap-x-5 gap-y-1 border-b-2 border-ink px-4 py-4 text-[14.5px] sm:grid-cols-[110px_minmax(0,1fr)]">
                      <span className="text-accent uppercase">{item.when}</span>
                      <span>
                        {item.url ? <a href={item.url} target="_blank" rel="noreferrer" className="link-underline">{item.what} ↗</a> : item.what}
                        <span className="block text-muted">{item.where}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── (04) Contact ─────────── */}
      <section id="contact" className="container-site scroll-mt-24 pt-24 md:pt-36" aria-labelledby="contact-title">
        <p className="eyebrow">(04) — {dict.contact.title}</p>
        <h2 id="contact-title" className="sr-only">{dict.contact.eyebrow}</h2>
        <a href={`mailto:${profile.email}`} className="mt-5 block text-[clamp(2.2rem,7vw,6.5rem)] leading-[0.95] font-black tracking-[-0.05em] [overflow-wrap:anywhere] underline decoration-accent decoration-[6px] underline-offset-[12px] hover:text-accent">
          {profile.email}
        </a>
        <ul className="mono mt-8 flex flex-wrap gap-x-8 text-[13px] uppercase">
          {socials.map(link => (
            <li key={link.label}><a href={link.href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center hover:text-accent">{link.label} ↗</a></li>
          ))}
          {profile.phone && <li><a href={`tel:${profile.phone.replace(/\s+/g, "")}`} className="inline-flex min-h-11 items-center hover:text-accent">{profile.phone}</a></li>}
        </ul>

        <div className="mt-14 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <ContactForm locale={locale} t={dict.contact} />
          <div className="relative hidden min-h-[460px] border-2 border-ink lg:block">
            <NetworkScene label={ui.scene} className="absolute inset-0" />
            <p className="mono absolute top-0 left-0 bg-ink px-3 py-1.5 text-[12px] text-page uppercase">{ui.reach}</p>
          </div>
        </div>
      </section>
    </>
  );
}
