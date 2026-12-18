import Image from "next/image";
import { ViewTransition } from "react";
import Link from "next/link";
import { pick, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { mediaUrl } from "@/lib/content";
import type { Project } from "@/lib/types";
import { Tilt } from "./tilt";

const number = (index: number) => String(index + 1).padStart(2, "0");

/** Couverture générée tant qu'il n'y a pas de capture : une grille en perspective, le numéro et le titre. */
function GeneratedCover({ project, title, index }: { project: Project; title: string; index: number }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-page" role="img" aria-label={title}>
      <div aria-hidden="true" className="floor" />
      <span aria-hidden="true" className="mono absolute top-4 left-4 text-[12.5px] text-subtle">{project.tech.slice(0, 3).join(" · ")}</span>
      <span aria-hidden="true" className="display absolute bottom-3 left-5 text-[clamp(4rem,7vw,5.5rem)] leading-none text-accent">{number(index)}</span>
    </div>
  );
}

export function ProjectCover({ project, locale, sizes, index = 0, priority = false }: { project: Project; locale: Locale; sizes: string; index?: number; priority?: boolean }) {
  const src = mediaUrl(project.cover_path);
  const title = pick(project.title, locale);
  if (src) return <Image src={src} alt={title} fill sizes={sizes} priority={priority} className="object-cover" />;
  return <GeneratedCover project={project} title={title} index={index} />;
}

/** Statut : « Livré » en vert, « En cours » en ambre. */
export function ProjectStatus({ project, dict }: { project: Project; dict: Dictionary }) {
  const inProgress = project.status === "in_progress";
  return (
    <span className="status" style={{ color: inProgress ? "var(--accent)" : "var(--ok)" }}>
      {inProgress ? dict.projects.inProgress : dict.projects.done}
    </span>
  );
}

/** Carte projet : la couverture et le texte, inclinés en 3D vers la souris. */
export function ProjectCard({ project, locale, dict, index = 0 }: { project: Project; locale: Locale; dict: Dictionary; index?: number }) {
  return (
    <Tilt className="h-full">
      <Link href={`/${locale}/projects/${project.slug}`} className="preserve panel group flex h-full flex-col transition-colors hover:border-border-strong">
        {/* Même nom que sur la page du projet : la couverture et le titre « voyagent » d'une page à l'autre. */}
        <ViewTransition name={`project-cover-${project.slug}`} share="morph" default="none">
          <div className="relative aspect-[16/10] overflow-hidden rounded-t-[5px] border-b border-border">
            <ProjectCover project={project} locale={locale} index={index} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
          </div>
        </ViewTransition>
        <div className="lift-sm flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="tag">{project.category}{project.year ? ` · ${project.year}` : ""}</p>
            <ProjectStatus project={project} dict={dict} />
          </div>
          <ViewTransition name={`project-title-${project.slug}`} share="morph" default="none">
            <h3 className="display mt-3 w-fit text-[1.75rem]">{pick(project.title, locale)}</h3>
          </ViewTransition>
          <p className="mt-2 flex-1 text-[15px] text-muted">{pick(project.summary, locale)}</p>
          <p className="tag mt-4">{project.tech.join(" · ")}</p>
          <span className="mt-5 flex items-center justify-between border-t border-border pt-4 text-[15px] font-medium">
            {dict.projects.read}
            <span aria-hidden="true" className="text-accent transition-transform group-hover:translate-x-1">→</span>
          </span>
        </div>
      </Link>
    </Tilt>
  );
}
