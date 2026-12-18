import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { pick } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { getContent, mediaUrl } from "@/lib/content";
import { fallbackContent } from "@/lib/fallback-content";
import { ProjectCover, ProjectStatus } from "@/components/project-card";
import { Tilt } from "@/components/tilt";
import { ProjectSplash } from "@/components/project-splash";

// Avec Cache Components, il faut au moins un paramètre connu au build : les slugs publiés, sinon ceux du contenu de secours.
export async function generateStaticParams() {
  const { projects } = await getContent();
  const slugs = (projects.length ? projects : fallbackContent.projects).map(project => ({ slug: project.slug }));
  return slugs;
}

async function findProject(slug: string) {
  const { projects } = await getContent();
  const index = projects.findIndex(project => project.slug === slug);
  return index === -1 ? null : { project: projects[index], index, next: projects.length > 1 ? projects[(index + 1) % projects.length] : null };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/projects/[slug]">): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const found = await findProject(slug);
  if (!found) return {};
  return { title: pick(found.project.title, locale), description: pick(found.project.summary, locale), alternates: { canonical: `/${locale}/projects/${slug}` } };
}

/** Étude de cas : l'en-tête et la couverture, la fiche technique, puis le récit en sections numérotées. */
export default async function ProjectPage({ params }: PageProps<"/[lang]/projects/[slug]">) {
  const [{ slug }, locale, dict] = await Promise.all([params, getLocale(), getDictionary()]);
  const found = await findProject(slug);
  if (!found) notFound();
  const { project, index, next } = found;
  const t = dict.project;

  const story = [
    { title: t.context, body: pick(project.context, locale) },
    { title: t.role, body: pick(project.my_role, locale) },
    { title: t.challenges, body: pick(project.challenges, locale) },
    { title: t.solution, body: pick(project.solution, locale) },
    { title: t.results, body: pick(project.results, locale) },
  ].filter(part => part.body);

  const facts = [
    { label: t.category, value: project.category },
    { label: t.year, value: project.year ? String(project.year) : null },
    { label: t.stack, value: project.tech.join(" · ") },
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact.value));

  return (
    <article className="container-site py-12 md:py-16">
      {/* Nouveau projet = nouvel élément (clé) = le splash rejoue. */}
      <ProjectSplash key={project.slug} number={`/${String(index + 1).padStart(2, "0")}`} title={pick(project.title, locale)} meta={[project.category, project.year, project.tech.slice(0, 3).join(" · ")].filter(Boolean).join(" — ")} />
      <Link href={`/${locale}/projects`} className="mono inline-flex min-h-11 items-center text-[13px] text-muted hover:text-foreground">← {t.back}</Link>

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="eyebrow">{String(index + 1).padStart(2, "0")} / {project.category}</p>
            <ProjectStatus project={project} dict={dict} />
          </div>
          <ViewTransition name={`project-title-${project.slug}`} share="morph" default="none">
            <h1 className="pop-title mt-5 w-fit text-[clamp(2.8rem,6.4vw,5rem)]">{pick(project.title, locale)}</h1>
          </ViewTransition>
          <p className="mt-5 max-w-[46ch] text-lg text-muted">{pick(project.summary, locale)}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            {project.live_url && <a href={project.live_url} target="_blank" rel="noreferrer" className="btn btn-primary">{t.live} ↗</a>}
            {project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer" className="btn btn-secondary">{t.code} ↗</a>}
          </div>
        </div>
        <Tilt max={4}>
          <ViewTransition name={`project-cover-${project.slug}`} share="morph" default="none">
            <div className="panel relative aspect-[16/10] overflow-hidden">
              <ProjectCover project={project} locale={locale} index={index} sizes="(min-width: 1024px) 640px, 95vw" priority />
            </div>
          </ViewTransition>
        </Tilt>
      </div>

      {/* Fiche technique */}
      <dl className="mt-16 grid border-y border-border sm:grid-cols-[repeat(3,auto)] sm:justify-start sm:gap-x-16">
        {facts.map(fact => (
          <div key={fact.label} className="py-5">
            <dt className="mono text-[12.5px] text-muted">{fact.label}</dt>
            <dd className="mt-1">{fact.value}</dd>
          </div>
        ))}
      </dl>

      {/* Le récit, section par section */}
      {story.length > 0 && (
        <div className="mt-6">
          {story.map((part, partIndex) => (
            <section key={part.title} className="depth-in grid gap-3 border-b border-border py-10 md:grid-cols-[240px_minmax(0,1fr)] md:gap-10">
              <h2 className="text-[15px] font-medium"><span className="mono mr-3 text-accent">{String(partIndex + 1).padStart(2, "0")}</span>{part.title}</h2>
              <p className="max-w-[68ch] text-lg whitespace-pre-line text-foreground/90">{part.body}</p>
            </section>
          ))}
        </div>
      )}

      {project.gallery.length > 0 && (
        <section className="mt-16" aria-labelledby="gallery-title">
          <h2 id="gallery-title" className="display text-3xl">{t.gallery}</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {project.gallery.map((path, imageIndex) => {
              const src = mediaUrl(path);
              return src ? (
                <Tilt key={path} max={3} className="depth-in">
                  <div className="panel relative aspect-[16/10] overflow-hidden">
                    <Image src={src} alt={`${pick(project.title, locale)} — ${imageIndex + 1}`} fill sizes="(min-width: 640px) 50vw, 95vw" className="object-cover" />
                  </div>
                </Tilt>
              ) : null;
            })}
          </div>
        </section>
      )}

      {next && (
        <Link href={`/${locale}/projects/${next.slug}`} className="panel group mt-20 flex items-center justify-between gap-6 p-7 transition-colors hover:border-border-strong">
          <span>
            <span className="mono block text-[12.5px] text-muted">{t.next}</span>
            <span className="display mt-1 block text-[clamp(1.8rem,3.4vw,2.6rem)]">{pick(next.title, locale)}</span>
          </span>
          <span aria-hidden="true" className="text-3xl text-accent transition-transform group-hover:translate-x-2">→</span>
        </Link>
      )}
    </article>
  );
}
