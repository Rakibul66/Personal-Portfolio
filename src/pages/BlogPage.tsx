import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Youtube } from "lucide-react";
import Header from "../components/sections/Header";
import CleanFooter from "../components/sections/CleanFooter";
import {
  apiService,
  BlogData,
  ProfileData,
  SiteConfigData,
} from "../services/api";

function formatShortMonthYear(dateStr?: string): string {
  if (!dateStr) return "2025";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "2025";
  return d.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

export default function BlogPage() {
  const [blogs, setBlogs] = useState<BlogData[]>(() =>
    apiService.getInitialBlogs().filter((b) => b.published !== false)
  );
  const [profile, setProfile] = useState<ProfileData>(() =>
    apiService.getInitialProfile()
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(() =>
    apiService.getInitialSiteConfig()
  );
  const [selectedTag, setSelectedTag] = useState("All");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const load = () => {
      apiService.getBlogs().then((data) => {
        if (data) setBlogs(data.filter((b) => b.published !== false));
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

  const tagCounts = useMemo(() => {
    const map = new Map<string, number>();
    blogs.forEach((b) => {
      const uniqueTags = Array.from(new Set(b.tags || []));
      uniqueTags.forEach((tag) => {
        if (tag) map.set(tag, (map.get(tag) || 0) + 1);
      });
    });
    return [
      { label: "All", count: blogs.length },
      ...Array.from(map.entries()).map(([label, count]) => ({ label, count })),
    ];
  }, [blogs]);

  useEffect(() => {
    if (selectedTag !== "All" && !tagCounts.some((t) => t.label === selectedTag)) {
      setSelectedTag("All");
    }
  }, [tagCounts, selectedTag]);

  const filteredBlogs = useMemo(() => {
    if (selectedTag === "All") return blogs;
    return blogs.filter((b) => (b.tags || []).includes(selectedTag));
  }, [blogs, selectedTag]);

  const featuredBlog = blogs[0];

  return (
    <div className="min-h-screen bg-[#121518] text-zinc-100 font-sans">
      <Header
        brandName={profile?.name}
        profile={profile}
        siteConfig={siteConfig}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-16 space-y-12">
        {/* Writing Page Header */}
        <div className="space-y-3">
          <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#b4c6ff]">
            {siteConfig?.writingEyebrow || "WRITING"}
          </p>
          <h1 className="display-title text-4xl sm:text-5xl font-bold tracking-tight text-zinc-50 max-w-2xl leading-[1.08]">
            {siteConfig?.writingTitle || "Notes from building mobile at scale"}
          </h1>
          <p className="text-base text-zinc-400">
            {blogs.length} articles &amp; video walkthroughs —{" "}
            {siteConfig?.writingSubtitle ||
              "Flutter, native Android, system design, and production engineering."}
          </p>
        </div>

        {/* Featured Article Card */}
        {featuredBlog && (
          <div className="rounded-2xl bg-[#181c22] border border-white/[0.08] p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6 hover:border-white/20 transition-colors">
            <div className="space-y-3 max-w-2xl">
              <div className="font-mono text-xs uppercase tracking-wider text-[#b4c6ff]">
                FEATURED · {(featuredBlog.tags?.[0] || "ARCHITECTURE").toUpperCase()} ·{" "}
                {formatShortMonthYear(featuredBlog.createdAt).toUpperCase()}
              </div>

              <Link
                to={`/blog/${featuredBlog.slug || featuredBlog.id}`}
                className="block"
              >
                <h2 className="display-title text-2xl sm:text-3xl font-bold text-zinc-50 hover:text-[#b4c6ff] transition-colors leading-snug">
                  {featuredBlog.title}
                </h2>
              </Link>

              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                {featuredBlog.excerpt}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              {featuredBlog.youtubeUrl && (
                <a
                  href={featuredBlog.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/15 hover:border-white/30 text-xs sm:text-sm font-medium text-zinc-200 transition-colors whitespace-nowrap"
                >
                  <Youtube size={15} className="text-rose-400" />
                  <span>YouTube</span>
                  <ArrowUpRight size={14} />
                </a>
              )}

              <Link
                to={`/blog/${featuredBlog.slug || featuredBlog.id}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#b4c6ff] hover:underline whitespace-nowrap"
              >
                <span>Read article</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        )}

        {/* All Articles Header + Tag Filter Pills */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="display-title text-xl sm:text-2xl font-bold text-zinc-50">
              All articles
            </h2>

            <div
              role="tablist"
              aria-label="Filter articles by tag"
              className="flex flex-wrap items-center gap-2"
            >
              {tagCounts.map((t) => {
                const isActive = selectedTag === t.label;
                return (
                  <button
                    key={t.label}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedTag(t.label)}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? "bg-[#b4c6ff] text-[#10141c] font-semibold"
                        : "border border-white/15 text-zinc-300 hover:border-white/30 hover:text-zinc-100 font-medium"
                    }`}
                  >
                    <span>{t.label}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isActive ? "text-[#10141c]/80" : "text-zinc-500"
                      }`}
                    >
                      {t.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hairline Article Rows */}
          {filteredBlogs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#181c22] p-12 text-center text-sm text-zinc-400">
              No articles match the selected filter.
            </div>
          ) : (
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {filteredBlogs.map((blog) => {
                const articleUrl = `/blog/${blog.slug || blog.id}`;
                const primaryTag = blog.tags?.[0] || "Engineering";

                return (
                  <div
                    key={blog.id || blog.slug || blog.title}
                    className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-8 min-w-0 flex-1">
                      <span className="font-mono text-xs text-zinc-500 tabular-nums w-24 shrink-0">
                        {formatShortMonthYear(blog.createdAt)}
                      </span>

                      <div className="min-w-0 flex-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <Link
                          to={articleUrl}
                          className="text-base sm:text-lg font-medium text-zinc-100 hover:text-[#b4c6ff] transition-colors"
                        >
                          {blog.title}
                        </Link>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {blog.youtubeUrl && (
                        <a
                          href={blog.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/15 hover:border-white/30 text-xs font-mono text-zinc-300 hover:text-zinc-100 transition-colors whitespace-nowrap"
                          title="Watch attached YouTube video"
                        >
                          <Youtube size={13} className="text-rose-400" />
                          <span>YouTube</span>
                          <ArrowUpRight size={12} />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedTag(primaryTag)}
                        className="px-3.5 py-1 rounded-full border border-white/15 text-xs font-mono text-zinc-400 hover:text-zinc-200 hover:border-white/30 transition-colors whitespace-nowrap"
                      >
                        {primaryTag}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <CleanFooter profile={profile} siteConfig={siteConfig} />
    </div>
  );
}
