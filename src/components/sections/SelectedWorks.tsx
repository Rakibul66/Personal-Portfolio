import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import { ProjectData, SiteConfigData } from "../../services/api";

type SelectedWorksProps = {
  projects: ProjectData[];
  siteConfig?: SiteConfigData | null;
};

const TOP_WORK_LIMIT = 10;

export default function SelectedWorks({ projects, siteConfig }: SelectedWorksProps) {
  const [showAll, setShowAll] = useState(false);

  const sortedProjects = useMemo(() => {
    if (!projects) return [];
    return [...projects].sort((a, b) => {
      const priorityA = a.order && a.order > 0 ? a.order : Number.MAX_SAFE_INTEGER;
      const priorityB = b.order && b.order > 0 ? b.order : Number.MAX_SAFE_INTEGER;
      if (priorityA !== priorityB) return priorityA - priorityB;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [projects]);

  if (sortedProjects.length === 0) return null;

  const eyebrow = siteConfig?.workEyebrow || "03 — PRODUCTS I'VE LED & SHIPPED";
  const heading = siteConfig?.workTitle || "Selected work";
  const hasMore = sortedProjects.length > TOP_WORK_LIMIT;
  const visibleProjects = showAll ? sortedProjects : sortedProjects.slice(0, TOP_WORK_LIMIT);

  return (
    <section id="projects" aria-labelledby="projects-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#b4c6ff]">
            {eyebrow}
          </p>
          <h2
            id="projects-heading"
            className="display-title text-2xl sm:text-4xl font-bold tracking-tight text-zinc-50"
          >
            {heading}
          </h2>
        </div>

        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#b4c6ff] hover:underline whitespace-nowrap shrink-0"
        >
          <span>All {projects.length} projects</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      {/* 4-Column Metric/Highlight Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {visibleProjects.map((project) => {
          const projectUrl = `/projects/${project.id || encodeURIComponent(project.title)}`;
          const categoryLabel = (project.category || "PRODUCT").toUpperCase();
          const yearLabel = project.year || "2025";
          const focalValue =
            project.subtitle ||
            (project.technologies && project.technologies.length > 0
              ? project.technologies.slice(0, 2).join(" · ")
              : "Production");

          return (
            <Link
              key={project.id || project.title}
              to={projectUrl}
              className="group rounded-2xl bg-[#181c22] border border-white/[0.08] p-5 sm:p-6 hover:border-white/20 transition-colors flex flex-col justify-between min-h-[205px]"
            >
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  {categoryLabel} · {yearLabel}
                </div>

                <h3 className="display-title text-lg font-bold text-zinc-50 mt-2 group-hover:text-[#b4c6ff] transition-colors">
                  {project.title}
                </h3>
              </div>

              <div className="mt-5 space-y-2">
                <div className="display-title text-xl sm:text-2xl font-bold text-[#b4c6ff] leading-tight">
                  {focalValue}
                </div>
                {project.description && (
                  <p className="text-xs sm:text-sm text-zinc-400 line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {hasMore && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#181c22] border border-white/10 px-5 py-2.5 text-sm font-semibold text-[#b4c6ff] hover:border-[#b4c6ff]/40 hover:bg-[#1e232b] transition-colors"
          >
            <span>
              {showAll
                ? "Show less"
                : `See more my work (${sortedProjects.length - TOP_WORK_LIMIT} more)`}
            </span>
            {showAll ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      )}
    </section>
  );
}
