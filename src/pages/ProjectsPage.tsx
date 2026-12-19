import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Header from "../components/sections/Header";
import CleanFooter from "../components/sections/CleanFooter";
import {
  apiService,
  ProjectData,
  ProfileData,
  SiteConfigData,
  resolveMediaUrl,
  DEFAULT_PROJECT_THUMBNAIL,
} from "../services/api";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectData[]>(() =>
    apiService.getInitialProjects()
  );
  const [profile, setProfile] = useState<ProfileData>(() =>
    apiService.getInitialProfile()
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(() =>
    apiService.getInitialSiteConfig()
  );
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const load = () => {
      apiService.getProjects().then((data) => {
        if (data) setProjects(data);
      });
      apiService.getProfile().then((prof) => {
        if (prof) setProfile(prof);
      });
      apiService.getSiteConfig().then((cfg) => {
        if (cfg) setSiteConfig(cfg);
      });
    };
    load();
    window.addEventListener("portfolio:updated", load);
    return () => window.removeEventListener("portfolio:updated", load);
  }, []);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    projects.forEach((p) => {
      const cat = p.category || "Product";
      map.set(cat, (map.get(cat) || 0) + 1);
    });
    return [
      { label: "All", count: projects.length },
      ...Array.from(map.entries()).map(([label, count]) => ({ label, count })),
    ];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All") return projects;
    return projects.filter(
      (p) => (p.category || "Product") === selectedCategory
    );
  }, [projects, selectedCategory]);

  return (
    <div className="min-h-screen bg-[#121518] text-zinc-100 font-sans">
      <Header
        brandName={profile?.name}
        profile={profile}
        siteConfig={siteConfig}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-16 space-y-10">
        {/* Work Page Header */}
        <div className="space-y-4">
          <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#b4c6ff]">
            WORK
          </p>
          <h1 className="display-title text-4xl sm:text-5xl font-bold tracking-tight text-zinc-50 max-w-2xl leading-[1.08]">
            Products I&rsquo;ve led, owned and built
          </h1>

          {/* Rounded Pill Category Filters with Counts */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-2.5 pt-2"
          >
            {categoryCounts.map((cat) => {
              const isActive = selectedCategory === cat.label;
              return (
                <button
                  key={cat.label}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(cat.label)}
                  className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? "bg-[#b4c6ff] text-[#10141c] font-semibold"
                      : "border border-white/15 text-zinc-300 hover:border-white/30 hover:text-zinc-100 font-medium"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? "text-[#10141c]/80" : "text-zinc-500"
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-Column Large Product Cards */}
        {filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#181c22] p-12 text-center text-sm text-zinc-400">
            No projects found in this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProjects.map((project) => {
              const coverImg = resolveMediaUrl(
                project.imageUrl,
                DEFAULT_PROJECT_THUMBNAIL
              );
              const projectUrl = `/projects/${
                project.id || encodeURIComponent(project.title)
              }`;
              const categoryLabel = (project.category || "PRODUCT").toUpperCase();
              const yearLabel = project.year || "2025";
              const tags =
                project.technologies && project.technologies.length > 0
                  ? project.technologies.slice(0, 2)
                  : [project.subtitle || "Production"];

              return (
                <article
                  key={project.id || project.title}
                  className="group rounded-2xl border border-white/[0.08] bg-[#181c22] overflow-hidden flex flex-col justify-between hover:border-white/20 transition-colors"
                >
                  <Link to={projectUrl} className="block">
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#121518] border-b border-white/[0.06]">
                      <img
                        src={coverImg}
                        alt={project.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        onError={(e) => {
                          const img = e.target as HTMLImageElement;
                          if (!img.dataset.fallbackApplied) {
                            img.dataset.fallbackApplied = "1";
                            img.src = DEFAULT_PROJECT_THUMBNAIL;
                          }
                        }}
                      />
                    </div>
                  </Link>

                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-2.5">
                      <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                        {categoryLabel} · {yearLabel}
                      </div>

                      <Link to={projectUrl} className="block">
                        <h2 className="display-title text-2xl font-bold text-zinc-50 group-hover:text-[#b4c6ff] transition-colors">
                          {project.title}
                        </h2>
                      </Link>

                      <p className="text-sm text-zinc-400 leading-relaxed line-clamp-2">
                        {project.description}
                      </p>
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-3 py-1 rounded-full border border-white/15 text-xs text-zinc-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <Link
                        to={projectUrl}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#b4c6ff] hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>View project</span>
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <CleanFooter profile={profile} siteConfig={siteConfig} />
    </div>
  );
}
