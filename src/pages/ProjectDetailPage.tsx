import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ExternalLink,
  ArrowUpRight,
  FolderGit2,
} from "lucide-react";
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

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [project, setProject] = useState<ProjectData | null>(() =>
    apiService.getInitialProjectById(id)
  );
  const [profile, setProfile] = useState<ProfileData>(() =>
    apiService.getInitialProfile()
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(() =>
    apiService.getInitialSiteConfig()
  );
  const [relatedProjects, setRelatedProjects] = useState<ProjectData[]>(() =>
    apiService
      .getInitialProjects()
      .filter((p) => p.id !== id)
      .slice(0, 3)
  );
  const [loading, setLoading] = useState(() => !apiService.getInitialProjectById(id));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (!id) return;

    const load = () => {
      Promise.all([
        apiService.getProjectById(id),
        apiService.getProfile(),
        apiService.getSiteConfig(),
        apiService.getProjects(),
      ])
        .then(([foundProject, prof, cfg, allProjects]) => {
          if (foundProject) setProject(foundProject);
          if (prof) setProfile(prof);
          if (cfg) setSiteConfig(cfg);
          if (allProjects) {
            setRelatedProjects(allProjects.filter((p) => p.id !== id).slice(0, 3));
          }
        })
        .finally(() => setLoading(false));
    };

    load();
    window.addEventListener("portfolio:updated", load);
    return () => window.removeEventListener("portfolio:updated", load);
  }, [id]);

  const coverImg = project
    ? resolveMediaUrl(project.imageUrl, DEFAULT_PROJECT_THUMBNAIL)
    : DEFAULT_PROJECT_THUMBNAIL;

  return (
    <div className="min-h-screen bg-[#121518] text-zinc-100 font-sans">
      <Header brandName={profile?.name} profile={profile} siteConfig={siteConfig} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 pb-20 space-y-10">
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-white/15 bg-[#181c22] text-zinc-200 hover:border-white/30 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Work</span>
          </button>
        </div>

        {loading && (
          <div className="py-24 text-center text-sm text-zinc-500">
            Loading project details...
          </div>
        )}

        {!loading && !project && (
          <div className="text-center py-20 border border-dashed border-white/[0.08] rounded-2xl p-8 bg-[#181c22] space-y-4">
            <FolderGit2 size={40} className="mx-auto text-zinc-500" />
            <h1 className="display-title text-2xl font-bold text-zinc-50">
              Project Not Found
            </h1>
            <p className="text-sm text-zinc-400 max-w-md mx-auto">
              The project you requested does not exist or has been removed.
            </p>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#b4c6ff] text-[#10141c] hover:bg-[#c8d6ff] transition-colors"
            >
              Browse All Work
            </Link>
          </div>
        )}

        {!loading && project && (
          <article className="space-y-8">
            <div className="space-y-4 pb-6 border-b border-white/[0.08]">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-400">
                {project.year && (
                  <>
                    <span className="tabular-nums text-[#b4c6ff]">{project.year}</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span>{project.category || "Application"}</span>
                {project.featured && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#b4c6ff]">Featured Case Study</span>
                  </>
                )}
              </div>

              <h1 className="display-title text-3xl sm:text-5xl font-bold tracking-tight text-zinc-50 leading-[1.08]">
                {project.title}
              </h1>

              {project.subtitle && (
                <p className="text-base text-[#b4c6ff] font-medium">
                  {project.subtitle}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-semibold bg-[#b4c6ff] text-[#10141c] hover:bg-[#c8d6ff] transition-colors"
                  >
                    <span>Visit Live Site</span>
                    <ExternalLink size={13} />
                  </a>
                )}
                {project.playStoreUrl && (
                  <a
                    href={project.playStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-white/15 bg-[#181c22] text-zinc-100 hover:border-white/30 transition-colors"
                  >
                    <span>Google Play Store</span>
                    <ArrowUpRight size={13} />
                  </a>
                )}
                {project.appStoreUrl && (
                  <a
                    href={project.appStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-white/15 bg-[#181c22] text-zinc-100 hover:border-white/30 transition-colors"
                  >
                    <span>Apple App Store</span>
                    <ArrowUpRight size={13} />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-white/15 bg-[#181c22] text-zinc-100 hover:border-white/30 transition-colors"
                  >
                    <span>Source Repository</span>
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </div>

            {coverImg && (
              <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden border border-white/[0.08] bg-[#181c22]">
                <img
                  src={coverImg}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const img = e.target as HTMLImageElement;
                    if (!img.dataset.fallbackApplied) {
                      img.dataset.fallbackApplied = "1";
                      img.src = DEFAULT_PROJECT_THUMBNAIL;
                    }
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {project.technologies && project.technologies.length > 0 && (
              <div className="p-6 rounded-2xl border border-white/[0.08] bg-[#181c22] space-y-2">
                <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  Technologies &amp; Architecture Stack
                </div>
                <div className="text-sm font-mono text-zinc-200">
                  {project.technologies.join(" · ")}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-white/[0.08] bg-[#181c22] p-6 sm:p-8 space-y-4">
              <h2 className="display-title text-xl font-bold text-zinc-50">
                Project Overview &amp; Execution
              </h2>
              <div className="text-base text-zinc-300 leading-relaxed whitespace-pre-wrap">
                {project.description}
              </div>
            </div>

            {relatedProjects.length > 0 && (
              <div className="pt-8 space-y-4 border-t border-white/[0.08]">
                <h3 className="display-title text-lg font-bold text-zinc-50">
                  More Selected Works
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {relatedProjects.map((rel) => (
                    <Link
                      key={rel.id || rel.title}
                      to={`/projects/${rel.id}`}
                      className="group p-4 rounded-2xl border border-white/[0.08] bg-[#181c22] hover:border-white/20 transition-colors space-y-1.5"
                    >
                      <h4 className="display-title text-sm font-bold text-zinc-50 group-hover:text-[#b4c6ff] line-clamp-1">
                        {rel.title}
                      </h4>
                      <p className="text-xs text-zinc-400 line-clamp-2">
                        {rel.description}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </article>
        )}
      </main>

      <CleanFooter profile={profile} siteConfig={siteConfig} />
    </div>
  );
}
