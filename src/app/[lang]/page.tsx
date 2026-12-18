import { Fragment } from "react";
import Link from "next/link";
import { pick } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { getContent, mediaUrl } from "@/lib/content";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { ContactForm } from "@/components/contact-form";
import { NetworkScene } from "@/components/network-scene";
import { Tilt } from "@/components/tilt";
import { CountUp } from "@/components/motion-text";

/** Niveau d'une compétence en pastilles : ●●○ pour 2 sur 3. */
const levelDots = (level: number) => "●".repeat(level) + "○".repeat(3 - level);

/**
 * Accueil, en cinq temps : le héros (réseau en 3D et traceroute), les chiffres, les projets phares,
 * la boîte à outils, puis les portes vers le parcours et les labs, et le contact.
 * Le parcours détaillé (formation, certifications, profil) vit sur sa propre page : /parcours.
 */
export default async function Home() {
  const [locale, dict, content] = await Promise.all([getLocale(), getDictionary(), getContent()]);
  const { profile, projects, skills, educations, certifications } = content;
  const featured = (projects.some(project => project.featured) ? projects.filter(project => project.featured) : projects).slice(0, 3);
  const cvUrl = mediaUrl(profile.cv_path);
  const ui = dict.ui;

  // Le traceroute : les formations, de la plus ancienne à la plus récente, puis la prochaine étape.
  const hops = [...educations].reverse().map(item => ({
    place: item.location ?? item.institution,
    detail: pick(item.title, locale).replace(/^Licence 3 — /, "L3 ").replace(/^Bachelor's \(3rd year\) — /, "BSc yr 3 · "),
    period: pick(item.period, locale),
  }));

  const stack = [...new Set(skills.flatMap(category => category.skills.map(skill => skill.name)))];

  const stats = [
    { value: dict.stats.degrees, label: dict.stats.degreesLabel },
    { value: String(projects.length), label: dict.stats.projectsLabel },
    { value: String(certifications.length), label: dict.stats.certificationsLabel },
  ];

  return (
    <>
      {/* ── Héros ─────────── */}
      <section className="container-site grid items-center gap-10 pt-12 pb-16 md:pt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-6" aria-labelledby="hero-title">
        <div>
          <p className="hero-in mono flex items-center gap-2.5 text-[13.5px] text-ok"><span className="dot-live animate-pulse" aria-hidden="true" />{ui.available} · {pick(profile.availability, locale)}</p>
          <h1 id="hero-title" className="pop-title mt-7 text-[clamp(3.2rem,7.4vw,6rem)]">
            {profile.display_name.split(" ").map((word, index) => (
              <Fragment key={`${word}-${index}`}><span className="hero-mask"><span className="hero-word" style={{ ["--d" as string]: index }}>{word}</span></span>{" "}</Fragment>
            ))}
          </h1>
          <p className="hero-in mono mt-5 text-[14px] text-muted" style={{ ["--d" as string]: 3 }}>{pick(profile.role, locale)}</p>
          <p className="hero-in mt-6 max-w-[32ch] text-[clamp(1.2rem,1.8vw,1.45rem)] leading-snug text-foreground/85" style={{ ["--d" as string]: 4 }}>{pick(profile.headline, locale)}</p>
          <div className="hero-in mt-9 flex flex-wrap gap-3" style={{ ["--d" as string]: 5 }}>
            <Link href={`/${locale}/projects`} className="btn btn-ink">{dict.hero.primary}</Link>
            {cvUrl && <a href={cvUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">{dict.hero.cv} ↓</a>}
          </div>
        </div>

        <div className="relative min-h-[420px] lg:min-h-[560px]">
          <NetworkScene label={ui.scene} className="absolute inset-0" />
          {/* Le traceroute, posé sur la scène */}
          <div className="hero-in terminal absolute bottom-0 left-0 w-[min(100%,320px)] bg-panel/90 backdrop-blur-sm lg:left-4" style={{ ["--d" as string]: 8 }}>
            <div className="terminal-bar"><span>$ {ui.traceroute}</span><span>{hops.length + 1} {ui.hops}</span></div>
            <ol className="grid gap-1 px-[18px] pt-3 pb-4">
              {hops.map((hop, index) => (
                <li key={`${hop.place}-${index}`} className="grid grid-cols-[18px_1fr_auto] gap-x-3 leading-relaxed">
                  <span className="text-subtle">{index + 1}</span>
                  <span>{hop.place}</span>
                  <span className="text-subtle">{hop.period.replace(/^(Depuis|Since) /, "").replace(/^\d{4} – /, "")}</span>
                  <span className="col-span-2 col-start-2 text-muted">{hop.detail}</span>
                </li>
              ))}
              <li className="grid grid-cols-[18px_1fr_auto] gap-3 text-ok">
                <span>{hops.length + 1}</span><span>{ui.you}</span><span aria-hidden="true">* * *</span>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* ── Chiffres ─────────── */}
      <section className="container-site" aria-label={locale === "fr" ? "En chiffres" : "Key figures"}>
        <dl className="grid grid-cols-3 border-y border-border">
          {stats.map((stat, index) => (
            <div key={stat.label} className={`flex flex-col-reverse justify-end py-6 ${index ? "border-l border-border pl-4 sm:pl-8" : ""}`}>
              <dt className="mono text-[12.5px] text-muted">{stat.label}</dt>
              <dd className="display text-[clamp(1.8rem,3.6vw,2.6rem)]"><CountUp value={stat.value} /></dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Bandeau de la stack ─────────── */}
      {stack.length > 0 && (
        <section className="marquee mt-10 overflow-hidden py-2" aria-label={ui.marquee}>
          <ul className="marquee-track">
            {[...stack, ...stack].map((name, index) => (
              <li key={`${name}-${index}`} aria-hidden={index >= stack.length || undefined} className="mono flex items-center gap-8 pr-8 text-[clamp(1.1rem,2vw,1.5rem)] whitespace-nowrap text-muted">
                {name}<span aria-hidden="true" className="text-accent">/</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ── 01 Projets phares ─────────── */}
      {featured.length > 0 && (
        <section id="projects" className="container-site scroll-mt-24 pt-28 md:pt-36" aria-labelledby="projects-title">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading id="projects-title" index={1} eyebrow={ui.featured} title={dict.projects.title} subtitle={dict.projects.subtitle} />
            <Link href={`/${locale}/projects`} className="link-underline inline-flex min-h-11 items-center font-medium">{dict.projects.all} →</Link>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map(project => (
              <div key={project.slug} className="depth-in">
                <ProjectCard project={project} locale={locale} dict={dict} index={projects.indexOf(project)} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── 02 Compétences ─────────── */}
      {skills.length > 0 && (
        <section id="skills" className="container-site scroll-mt-24 pt-28 md:pt-36" aria-labelledby="skills-title">
          <SectionHeading id="skills-title" index={2} eyebrow={dict.skills.eyebrow} title={dict.skills.title} />
          <div className="depth-in mt-12 grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
            {skills.map(category => (
              <div key={pick(category.name, "fr")} className="bg-page p-5">
                <h3 className="mono text-[12.5px] font-medium tracking-wider text-muted uppercase">{pick(category.name, locale)}</h3>
                <ul className="mt-4 grid gap-2">
                  {category.skills.map(skill => (
                    <li key={skill.name} className="flex items-baseline justify-between gap-3 text-[15px]">
                      <span>{skill.name}</span>
                      <span className={`mono flex-none text-[11px] tracking-widest ${skill.level >= 2 ? "text-accent" : "text-subtle"}`} title={dict.skills.levels[skill.level - 1]}>
                        <span aria-hidden="true">{levelDots(skill.level)}</span>
                        <span className="sr-only">{dict.skills.levels[skill.level - 1]}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mono mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[12.5px] text-muted">
            {dict.skills.levels.map((label, index) => <span key={label}><span aria-hidden="true" className={index ? "text-accent" : "text-subtle"}>{levelDots(index + 1)}</span> {label}</span>)}
          </p>
        </section>
      )}

      {/* ── 03 Aller plus loin : parcours et labs ─────────── */}
      <section className="container-site pt-28 md:pt-36" aria-labelledby="more-title">
        <SectionHeading id="more-title" index={3} eyebrow={ui.more} title={dict.about.title} />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {[
            { href: `/${locale}/parcours`, eyebrow: dict.journey.eyebrow, title: dict.journey.title, text: ui.journeyText },
            { href: `/${locale}/labs`, eyebrow: dict.labs.eyebrow, title: dict.labs.title, text: ui.labsText },
          ].map(door => (
            <Tilt key={door.href} className="depth-in h-full" max={4}>
              <Link href={door.href} className="preserve panel group relative flex h-full min-h-[260px] flex-col overflow-hidden p-7 transition-colors hover:border-border-strong">
                <div aria-hidden="true" className="floor opacity-60" />
                <div className="lift relative flex flex-1 flex-col">
                  <p className="eyebrow">{door.eyebrow}</p>
                  <h3 className="display mt-3 max-w-[18ch] text-[clamp(1.6rem,2.6vw,2.1rem)]">{door.title}</h3>
                  <p className="mt-2 max-w-[42ch] text-muted">{door.text}</p>
                  <span className="mt-auto pt-6 font-medium">{ui.open} <span aria-hidden="true" className="inline-block text-accent transition-transform group-hover:translate-x-1">→</span></span>
                </div>
              </Link>
            </Tilt>
          ))}
        </div>
      </section>

      {/* ── 04 Contact ─────────── */}
      <section id="contact" className="container-site scroll-mt-24 pt-28 md:pt-36" aria-labelledby="contact-title">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading id="contact-title" index={4} eyebrow={dict.contact.eyebrow} title={dict.contact.title} subtitle={dict.contact.subtitle} />
            <dl className="mt-8 grid gap-1">
              <dt className="mono text-[12.5px] text-muted">{dict.contact.direct}</dt>
              <dd><a href={`mailto:${profile.email}`} className="link-underline mono inline-flex min-h-11 items-center text-lg break-all">{profile.email}</a></dd>
              {profile.phone && <dd><a href={`tel:${profile.phone.replace(/\s+/g, "")}`} className="mono inline-flex min-h-11 items-center text-muted hover:text-foreground">{profile.phone}</a></dd>}
            </dl>
          </div>
          <div className="lg:col-span-7">
            <ContactForm locale={locale} t={dict.contact} />
          </div>
        </div>
      </section>
    </>
  );
}
