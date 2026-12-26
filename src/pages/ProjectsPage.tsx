import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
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

const INITIAL_LIMIT = 10;

const TYPE_OPTIONS = ["All", "App", "Web", "Both"] as const;
const SCOPE_OPTIONS = ["All", "Client", "Office", "Personal"] as const;

function getProjectType(p: ProjectData): string {
  if (p.projectType && ["App", "Web", "Both"].includes(p.projectType)) {
    return p.projectType;
  }
  const cat = `${p.category || ""} ${p.subtitle || ""}`.toLowerCase();
  const hasApp = cat.includes("mobile") || cat.includes("flutter") || cat.includes("android") || cat.includes("ios") || cat.includes("app");
  const hasWeb = cat.includes("web") || cat.includes("react") || cat.includes("frontend");
  if (hasApp && hasWeb) return "Both";
  if (hasWeb) return "Web";
  return "App";
}

function getProjectScope(p: ProjectData): string {
  if (p.scope && ["Client", "Office", "Personal"].includes(p.scope)) {
    return p.scope;
  }
  return "Client";
}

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
  const [selectedType, setSelectedType] = useState<string>("All");
  const [selectedScope, setSelectedScope] = useState<string>("All");
  const [showAll, setShowAll] = useState<boolean>(false);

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

  // Reset pagination when filters change
  useEffect(() => {
    setShowAll(false);
  }, [selectedType, selectedScope]);

  // Sort by Priority (1 = top; 0/unset = after numbered priorities)
  const sortedProjects = useMemo(() => {
    return [...projects].sort((a, b) => {
      const ao = a.order && a.order > 0 ? a.order : Number.MAX_SAFE_INTEGER;
      const bo = b.order && b.order > 0 ? b.order : Number.MAX_SAFE_INTEGER;
      return ao - bo;
    });
  }, [projects]);

  const typeCounts = useMemo(() => {
    const map: Record<string, number> = { All: sortedProjects.length, App: 0, Web: 0, Both: 0 };
    sortedProjects.forEach((p) => {
      const t = getProjectType(p);
      map[t] = (map[t] || 0) + 1;
    });
    return map;
  }, [sortedProjects]);

  const scopeCounts = useMemo(() => {
    const map: Record<string, number> = { All: sortedProjects.length, Client: 0, Office: 0, Personal: 0 };
    sortedProjects.forEach((p) => {
      const s = getProjectScope(p);
      map[s] = (map[s] || 0) + 1;
    });
    return map;
  }, [sortedProjects]);

  const filteredProjects = useMemo(() => {
    return sortedProjects.filter((p) => {
      const typeMatch = selectedType === "All" || getProjectType(p) === selectedType;
      const scopeMatch = selectedScope === "All" || getProjectScope(p) === selectedScope;
      return typeMatch && scopeMatch;
    });
  }, [sortedProjects, selectedType, selectedScope]);

  const visibleProjects = showAll
    ? filteredProjects
    : filteredProjects.slice(0, INITIAL_LIMIT);

  const hiddenCount = Math.max(0, filteredProjects.length - INITIAL_LIMIT);

  return (
    <div className="min-h-screen bg-[#121518] text-zinc-100 font-sans">
      <Header
        brandName={profile?.name}
        profile={profile}
        siteConfig={siteConfig}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-16 space-y-10">
        {/* Projects Page Header */}
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#b4c6ff]">
              PROJECTS
            </p>
            <h1 className="display-title text-4xl sm:text-5xl font-bold tracking-tight text-zinc-50 max-w-2xl leading-[1.08]">
              Products I&rsquo;ve led, owned and built
            </h1>
          </div>

          {/* Dual Filter Groups: Type & Scope */}
          <div className="flex flex-col gap-3 pt-1">
            {/* Type Filter: App / Web / Both */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 mr-1.5 w-12">
                Type
              </span>
              {TYPE_OPTIONS.map((type) => {
                const isActive = selectedType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedType(type)}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? "bg-[#b4c6ff] text-[#10141c] font-semibold"
                        : "border border-white/15 text-zinc-300 hover:border-white/30 hover:text-zinc-100 font-medium"
                    }`}
                  >
                    <span>{type}</span>
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        isActive ? "text-[#10141c]/80" : "text-zinc-500"
                      }`}
                    >
                      {typeCounts[type] || 0}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Scope Filter: Client / Office / Personal */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 mr-1.5 w-12">
                For
              </span>
              {SCOPE_OPTIONS.map((scope) => {
                const isActive = selectedScope === scope;
                return (
                  <button
                    key={scope}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedScope(scope)}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? "bg-[#b4c6ff] text-[#10141c] font-semibold"
                        : "border border-white/15 text-zinc-300 hover:border-white/30 hover:text-zinc-100 font-medium"
                    }`}
                  >
                    <span>{scope}</span>
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        isActive ? "text-[#10141c]/80" : "text-zinc-500"
                      }`}
                    >
                      {scopeCounts[scope] || 0}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2-Column Product Cards (Max 10 Initially) */}
        {visibleProjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#181c22] p-12 text-center text-sm text-zinc-400">
            No projects match the selected filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleProjects.map((project) => {
              const coverImg = resolveMediaUrl(
                project.imageUrl,
                DEFAULT_PROJECT_THUMBNAIL
              );
              const projectUrl = `/projects/${
                project.id || encodeURIComponent(project.title)
              }`;
              const typeLabel = getProjectType(project);
              const scopeLabel = getProjectScope(project);
              const yearLabel = project.year || "2025";
              const tags =
                project.technologies && project.technologies.length > 0
                  ? project.technologies.slice(0, 3)
                  : [project.subtitle || "Production"];
              const summaryText = project.problemSolved?.trim() || project.description;
              const topFeatures = (project.features || []).slice(0, 2);

              return (
                <article
                  key={project.id || project.title}
                  className="group rounded-2xl border border-white/[0.08] bg-[#181c22] overflow-hidden flex flex-col justify-between hover:border-[#b4c6ff]/35 transition-colors"
                >
                  <Link to={projectUrl} className="block p-2.5 pb-0">
                    <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#0d1014] border border-white/[0.06] flex items-center justify-center p-2">
                      <img
                        src={coverImg}
                        alt={project.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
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

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
                        <span className="px-2 py-0.5 rounded bg-[#b4c6ff]/15 text-[#b4c6ff] border border-[#b4c6ff]/25">
                          {typeLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white/[0.05] text-zinc-300 border border-white/10">
                          {scopeLabel}
                        </span>
                        <span className="text-zinc-500 ml-auto tabular-nums">
                          {yearLabel}
                        </span>
                      </div>

                      <Link to={projectUrl} className="block">
                        <h2 className="display-title text-2xl font-bold text-zinc-50 group-hover:text-[#b4c6ff] transition-colors">
                          {project.title}
                        </h2>
                      </Link>

                      <p className="text-sm text-zinc-400 leading-relaxed line-clamp-2">
                        {summaryText}
                      </p>

                      {topFeatures.length > 0 && (
                        <ul className="space-y-1 pt-1 text-xs text-zinc-400 list-disc pl-4 marker:text-[#b4c6ff]/70">
                          {topFeatures.map((feat, idx) => (
                            <li key={idx} className="truncate">
                              {feat}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-0.5 rounded-full border border-white/15 text-[11px] text-zinc-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <Link
                        to={projectUrl}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#b4c6ff] hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>View</span>
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Animated See More Arrow Button when > 10 projects */}
        {hiddenCount > 0 && (
          <div className="flex flex-col items-center pt-4">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="group inline-flex flex-col items-center gap-2 px-6 py-3 rounded-full border border-white/15 bg-[#181c22] hover:border-[#b4c6ff]/50 text-sm font-semibold text-zinc-100 hover:text-[#b4c6ff] transition-all"
            >
              <span className="inline-flex items-center gap-2">
                {showAll ? (
                  <>
                    <span>Show less</span>
                    <ChevronUp size={17} />
                  </>
                ) : (
                  <>
                    <span>See more projects ({hiddenCount})</span>
                    <ChevronDown size={17} className="animate-bounce" />
                  </>
                )}
              </span>
            </button>
          </div>
        )}
      </main>

      <CleanFooter profile={profile} siteConfig={siteConfig} />
    </div>
  );
}
