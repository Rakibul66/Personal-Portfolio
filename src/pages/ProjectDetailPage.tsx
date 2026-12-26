import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ExternalLink,
  ArrowUpRight,
  FolderGit2,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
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

function stripBold(text: string): string {
  return text.replace(/\*\*/g, "").trim();
}

type DescBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "bullets"; items: string[] }
  | { type: "callout"; text: string };

function parseDescription(raw: string): DescBlock[] {
  const lines = (raw || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const blocks: DescBlock[] = [];
  let currentBullets: string[] = [];

  const flushBullets = () => {
    if (currentBullets.length > 0) {
      blocks.push({ type: "bullets", items: currentBullets });
      currentBullets = [];
    }
  };

  lines.forEach((line, idx) => {
    const isBullet = /^([✔✓✅•→\-]|\*(?!\*)|\d+\.)\s*/.test(line);
    const isBoldLine = /^\*\*.*\*\*$/.test(line);

    if (isBullet) {
      const cleaned = stripBold(line.replace(/^([✔✓✅•→\-]|\*(?!\*)|\d+\.)\s*/, ""));
      if (cleaned) currentBullets.push(cleaned);
    } else if (isBoldLine) {
      flushBullets();
      const cleaned = stripBold(line);
      if (idx === lines.length - 1 && cleaned.length > 24) {
        blocks.push({ type: "callout", text: cleaned });
      } else {
        blocks.push({ type: "heading", text: cleaned });
      }
    } else {
      flushBullets();
      blocks.push({ type: "paragraph", text: stripBold(line) });
    }
  });

  flushBullets();
  return blocks;
}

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
  const [loading, setLoading] = useState(() => !apiService.getInitialProjectById(id));
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (!id) return;

    const load = () => {
      Promise.all([
        apiService.getProjectById(id),
        apiService.getProfile(),
        apiService.getSiteConfig(),
      ])
        .then(([foundProject, prof, cfg]) => {
          if (foundProject) setProject(foundProject);
          if (prof) setProfile(prof);
          if (cfg) setSiteConfig(cfg);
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

  const screenshots = useMemo(() => {
    if (!project || !Array.isArray(project.images)) return [];
    return project.images
      .map((u) => resolveMediaUrl(u))
      .filter((u): u is string => Boolean(u));
  }, [project]);

  const allGallery = useMemo(() => {
    const list: string[] = [];
    if (coverImg) list.push(coverImg);
    screenshots.forEach((s) => {
      if (!list.includes(s)) list.push(s);
    });
    return list;
  }, [coverImg, screenshots]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? null : (i + 1) % allGallery.length));
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i === null ? null : (i - 1 + allGallery.length) % allGallery.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, allGallery.length]);

  const blocks = useMemo(
    () => parseDescription(project?.description || ""),
    [project?.description]
  );

  return (
    <div className="min-h-screen bg-[#121518] text-zinc-100 font-sans">
      <Header brandName={profile?.name} profile={profile} siteConfig={siteConfig} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 pb-20 space-y-10">
        <div>
          <button
            type="button"
            onClick={() => navigate("/projects")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-white/15 bg-[#181c22] text-zinc-200 hover:border-white/30 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Projects</span>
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
              Browse All Projects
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
                <span>{project.projectType || project.category || "Application"}</span>
                {project.scope && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{project.scope}</span>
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

            {/* Fitted Cover Image (Click to enlarge) */}
            {coverImg && (
              <button
                type="button"
                onClick={() => setLightboxIdx(0)}
                className="w-full rounded-2xl overflow-hidden border border-white/[0.08] bg-[#0d1014] p-2 sm:p-3 flex items-center justify-center hover:border-[#b4c6ff]/40 transition-colors"
              >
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
                  className="max-h-[500px] w-auto max-w-full rounded-xl object-contain"
                />
              </button>
            )}

            {/* 4-Column Metadata Bar */}
            <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-white/[0.08] divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
              <div className="py-4 lg:pr-6">
                <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  Type
                </div>
                <div className="mt-1 text-sm font-medium text-zinc-100">
                  {project.projectType || "App"}
                </div>
              </div>
              <div className="py-4 lg:px-6">
                <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  Made For
                </div>
                <div className="mt-1 text-sm font-medium text-zinc-100">
                  {project.scope || "Client"}
                </div>
              </div>
              <div className="py-4 lg:px-6">
                <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  Timeline
                </div>
                <div className="mt-1 text-sm font-medium text-zinc-100">
                  {project.year || "2025"}
                </div>
              </div>
              <div className="py-4 lg:pl-6">
                <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  Platform
                </div>
                <div className="mt-1 text-sm font-medium text-zinc-100">
                  {project.category || "Application"}
                </div>
              </div>
            </div>

            {/* Multiple Screenshots Gallery */}
            {screenshots.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="display-title text-xl font-bold text-zinc-50">
                    Screenshots
                  </h2>
                  <span className="font-mono text-xs text-zinc-500">
                    {screenshots.length} {screenshots.length === 1 ? "image" : "images"}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                  {screenshots.map((imgUrl, idx) => {
                    const galleryIndex = allGallery.indexOf(imgUrl);
                    return (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setLightboxIdx(galleryIndex >= 0 ? galleryIndex : 0)}
                        className="group rounded-xl overflow-hidden border border-white/[0.08] bg-[#0d1014] p-1.5 hover:border-[#b4c6ff]/50 transition-all"
                      >
                        <div className="aspect-[4/3] w-full flex items-center justify-center rounded-lg overflow-hidden bg-[#121518]">
                          <img
                            src={imgUrl}
                            alt={`${project.title} screenshot ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Styled Card-Based Description + Stack Sidebar */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              <div className="lg:col-span-2 space-y-5">
                {blocks.map((block, idx) => {
                  if (block.type === "heading") {
                    return (
                      <h2
                        key={idx}
                        className="display-title text-xl font-bold text-zinc-50 pt-2"
                      >
                        {block.text}
                      </h2>
                    );
                  }
                  if (block.type === "bullets") {
                    return (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {block.items.map((item, i) => (
                          <div
                            key={i}
                            className="rounded-xl border border-white/[0.08] bg-[#181c22] p-4 flex items-start gap-3 hover:border-[#b4c6ff]/30 transition-colors"
                          >
                            <CheckCircle2
                              size={16}
                              className="text-[#b4c6ff] shrink-0 mt-0.5"
                            />
                            <span className="text-sm text-zinc-200 leading-relaxed">
                              {item}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  }
                  if (block.type === "callout") {
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl border border-[#b4c6ff]/25 bg-[#b4c6ff]/[0.06] px-5 py-4 text-sm font-semibold text-[#d6e1ff]"
                      >
                        {block.text}
                      </div>
                    );
                  }
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl border border-white/[0.08] bg-[#181c22] p-5 text-sm sm:text-base text-zinc-300 leading-relaxed"
                    >
                      {block.text}
                    </div>
                  );
                })}
              </div>

              {/* Right Sidebar: Stack */}
              <aside className="space-y-4">
                {project.technologies && project.technologies.length > 0 && (
                  <div className="rounded-2xl border border-white/[0.08] bg-[#181c22] p-6 space-y-3">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                      Stack
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1 rounded-full text-xs font-medium bg-[#121518] border border-white/10 text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {project.subtitle && (
                  <div className="rounded-2xl border border-white/[0.08] bg-[#181c22] p-6 space-y-1.5">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                      Highlight
                    </div>
                    <div className="display-title text-xl font-bold text-zinc-50">
                      {project.subtitle}
                    </div>
                  </div>
                )}
              </aside>
            </div>
          </article>
        )}
      </main>

      {/* Fullscreen Lightbox Modal */}
      {lightboxIdx !== null && allGallery[lightboxIdx] && (
        <div
          className="fixed inset-0 z-[150] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute right-4 top-4 w-10 h-10 rounded-full border border-white/20 bg-black/60 text-zinc-100 flex items-center justify-center hover:bg-white/10"
            aria-label="Close image"
          >
            <X size={18} />
          </button>

          {allGallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx - 1 + allGallery.length) % allGallery.length);
                }}
                className="absolute left-4 w-10 h-10 rounded-full border border-white/20 bg-black/60 text-zinc-100 flex items-center justify-center hover:bg-white/10"
                aria-label="Previous image"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % allGallery.length);
                }}
                className="absolute right-4 w-10 h-10 rounded-full border border-white/20 bg-black/60 text-zinc-100 flex items-center justify-center hover:bg-white/10"
                aria-label="Next image"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          <img
            src={allGallery[lightboxIdx]}
            alt={`Preview ${lightboxIdx + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}

      <CleanFooter profile={profile} siteConfig={siteConfig} />
    </div>
  );
}
