import Image from "next/image";
import { ViewTransition } from "react";
import Link from "next/link";
import { pick, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { mediaUrl } from "@/lib/content";
import type { Project } from "@/lib/types";

const number = (index: number) => `/${String(index + 1).padStart(2, "0")}`;

/** Couverture générée tant qu'il n'y a pas de capture : grille en perspective et numéro géant. */
function GeneratedCover({ project, title, index }: { project: Project; title: string; index: number }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-page" role="img" aria-label={title}>
      <div aria-hidden="true" className="floor" />
      <span aria-hidden="true" className="mono absolute top-4 left-4 text-[12.5px] uppercase">{project.tech.slice(0, 3).join(" · ")}</span>
      <span aria-hidden="true" className="display absolute bottom-3 left-4 text-[clamp(5rem,11vw,9rem)] text-accent">{number(index)}</span>
    </div>
  );
}

export function ProjectCover({ project, locale, sizes, index = 0, priority = false }: { project: Project; locale: Locale; sizes: string; index?: number; priority?: boolean }) {
  const src = mediaUrl(project.cover_path);
  const title = pick(project.title, locale);
  if (src) return <Image src={src} alt={title} fill sizes={sizes} priority={priority} className="object-cover" />;
  return <GeneratedCover project={project} title={title} index={index} />;
}

/** Statut : « Livré » ou « En cours », en capitales mono. */
export function ProjectStatus({ project, dict }: { project: Project; dict: Dictionary }) {
  return <span className="status">{project.status === "in_progress" ? `${dict.projects.inProgress} …` : `${dict.projects.done} ✓`}</span>;
}

/** Ligne de projet : numéro, titre géant, résumé, catégorie. Toute la ligne passe en bleu au survol. */
export function ProjectRow({ project, locale, dict, index = 0 }: { project: Project; locale: Locale; dict: Dictionary; index?: number }) {
  const status = project.status === "in_progress" ? dict.projects.inProgress : dict.projects.done;
  return (
    <Link href={`/${locale}/projects/${project.slug}`} data-row={index} style={{ ["--i" as string]: index }} className="prow reveal-row group grid grid-cols-[56px_minmax(0,1fr)] items-center gap-x-6 gap-y-2 border-b-2 border-ink px-3 py-7 md:grid-cols-[80px_minmax(0,1fr)_minmax(0,1.1fr)_170px]">
      <span className="mono prow-soft text-[14px] text-accent">{number(index)}</span>
      <ViewTransition name={`project-title-${project.slug}`} share="morph" default="none">
        <span className="prow-title display w-fit text-[clamp(1.9rem,3.8vw,3.2rem)]">{pick(project.title, locale)}</span>
      </ViewTransition>
      <span className="prow-soft col-start-2 text-[16px] text-muted md:col-start-auto">{pick(project.summary, locale)}</span>
      <span className="mono prow-soft col-start-2 text-[12px] text-muted uppercase md:col-start-auto md:text-right">
        {project.category} · {status} <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
      </span>
    </Link>
  );
}

/** Données de l'aperçu flottant (voir ProjectList) pour chaque projet, dans l'ordre de la liste. */
export function projectPreviews(projects: Project[]) {
  return projects.map((project, index) => ({
    number: number(index),
    tech: project.tech.slice(0, 3).join(" · "),
    cover: mediaUrl(project.cover_path),
  }));
}
