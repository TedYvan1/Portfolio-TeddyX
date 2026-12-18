import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { getContent } from "@/lib/content";
import { ProjectRow, projectPreviews } from "@/components/project-card";
import { ProjectList } from "@/components/project-list";
import { SectionHeading } from "@/components/section-heading";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return { title: dict.meta.projectsTitle, description: dict.projects.subtitle, alternates: { canonical: `/${locale}/projects` } };
}

export default async function ProjectsPage() {
  const [locale, dict, { projects }] = await Promise.all([getLocale(), getDictionary(), getContent()]);
  return (
    <div className="container-site py-14 md:py-20">
      <SectionHeading as="h1" title={dict.projects.eyebrow} eyebrow={`${String(projects.length).padStart(2, "0")}`} subtitle={dict.projects.title} />
      <p className="mt-3 max-w-[60ch] text-muted">{dict.projects.subtitle}</p>
      {projects.length ? (
        <div className="mt-12 border-t-2 border-ink">
          <ProjectList previews={projectPreviews(projects)}>
            {projects.map((project, index) => <ProjectRow key={project.slug} project={project} locale={locale} dict={dict} index={index} />)}
          </ProjectList>
        </div>
      ) : (
        <p className="panel mt-12 p-10 text-center text-muted">{dict.projects.empty}</p>
      )}
    </div>
  );
}
