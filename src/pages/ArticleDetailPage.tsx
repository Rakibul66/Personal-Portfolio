import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Share2, BookOpen, Check, Youtube, ArrowUpRight } from "lucide-react";
import Header from "../components/sections/Header";
import CleanFooter from "../components/sections/CleanFooter";
import {
  apiService,
  BlogData,
  ProfileData,
  SiteConfigData,
  resolveMediaUrl,
  DEFAULT_BLOG_THUMBNAIL,
} from "../services/api";

export function getYouTubeId(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/(?:embed|shorts|live|v)\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const match = trimmed.match(re);
    if (match?.[1]) return match[1];
  }
  return null;
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  // Split on **bold**, `code`, and [label](https://...) safely without HTML injection
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-zinc-50">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-[#121518] border border-white/10 font-mono text-[13px] text-[#b4c6ff]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#b4c6ff] underline underline-offset-2 hover:text-zinc-50"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function ArticleMarkdownBody({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <pre
          key={`code-${i}`}
          className="rounded-xl bg-[#121518] border border-white/10 p-4 overflow-x-auto font-mono text-xs sm:text-sm text-zinc-200 leading-relaxed"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    // Headings
    if (line.startsWith("### ")) {
      blocks.push(
        <h3 key={`h3-${i}`} className="display-title text-lg font-bold text-zinc-50 pt-2">
          {renderInlineMarkdown(line.slice(4))}
        </h3>
      );
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push(
        <h2 key={`h2-${i}`} className="display-title text-xl sm:text-2xl font-bold text-zinc-50 pt-3">
          {renderInlineMarkdown(line.slice(3))}
        </h2>
      );
      i++;
      continue;
    }
    if (line.startsWith("# ")) {
      blocks.push(
        <h2 key={`h1-${i}`} className="display-title text-2xl font-bold text-zinc-50 pt-3">
          {renderInlineMarkdown(line.slice(2))}
        </h2>
      );
      i++;
      continue;
    }

    // Ordered list block
    if (/^\d+\.\s+/.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="list-decimal pl-5 space-y-2 text-zinc-200">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Unordered list block
    if (/^[-*]\s+/.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc pl-5 space-y-2 text-zinc-200">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Empty line spacer
    if (!line.trim()) {
      i++;
      continue;
    }

    // Paragraph
    blocks.push(
      <p key={`p-${i}`} className="text-base text-zinc-200 leading-relaxed">
        {renderInlineMarkdown(line)}
      </p>
    );
    i++;
  }

  return <div className="space-y-4">{blocks}</div>;
}

export default function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [article, setArticle] = useState<BlogData | null>(() =>
    apiService.getInitialBlogBySlug(slug)
  );
  const [profile, setProfile] = useState<ProfileData>(() =>
    apiService.getInitialProfile()
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(() =>
    apiService.getInitialSiteConfig()
  );
  const [recentArticles, setRecentArticles] = useState<BlogData[]>(() =>
    apiService
      .getInitialBlogs()
      .filter((b) => b.published !== false && b.slug !== slug && b.id !== slug)
      .slice(0, 3)
  );
  const [loading, setLoading] = useState(() => !apiService.getInitialBlogBySlug(slug));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (!slug) return;

    const load = () => {
      Promise.all([
        apiService.getBlogBySlug(slug),
        apiService.getProfile(),
        apiService.getBlogs(),
        apiService.getSiteConfig(),
      ])
        .then(([foundArticle, prof, allArticles, cfg]) => {
          setArticle(foundArticle);
          if (prof) setProfile(prof);
          if (cfg) setSiteConfig(cfg);
          if (allArticles) {
            setRecentArticles(
              allArticles
                .filter((b) => b.published !== false && b.slug !== slug && b.id !== slug)
                .slice(0, 3)
            );
          }
        })
        .finally(() => setLoading(false));
    };

    load();
    window.addEventListener("portfolio:updated", load);
    return () => window.removeEventListener("portfolio:updated", load);
  }, [slug]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const ytId = getYouTubeId(article?.youtubeUrl);

  return (
    <div className="min-h-screen bg-[#121518] text-zinc-100 font-sans">
      <Header brandName={profile?.name} profile={profile} siteConfig={siteConfig} />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-20 space-y-10">
        <div>
          <button
            type="button"
            onClick={() => navigate("/blog")}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border border-white/15 bg-[#181c22] text-zinc-200 hover:border-white/30 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Writing</span>
          </button>
        </div>

        {loading && (
          <div className="py-24 text-center text-sm text-zinc-500">
            Loading article...
          </div>
        )}

        {!loading && !article && (
          <div className="text-center py-20 border border-dashed border-white/15 rounded-2xl p-8 bg-[#181c22] space-y-4">
            <BookOpen size={40} className="mx-auto text-zinc-400" />
            <h1 className="font-display text-2xl font-bold text-zinc-50">
              Article Not Found
            </h1>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#b4c6ff] text-[#10141c] hover:bg-[#c8d6ff] transition-colors"
            >
              Browse Articles
            </Link>
          </div>
        )}

        {!loading && article && (
          <article className="space-y-8">
            <div className="space-y-4 pb-6 border-b border-white/[0.08]">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400 font-mono tabular-nums">
                <div className="flex items-center gap-2">
                  <span>
                    {article.createdAt
                      ? new Date(article.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "Recent"}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readingTime || "5 min read"}</span>
                </div>

                <div className="flex items-center gap-2">
                  {article.youtubeUrl && (
                    <a
                      href={article.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 bg-[#181c22] text-zinc-200 hover:border-white/30 transition-colors font-sans"
                    >
                      <Youtube size={13} className="text-rose-400" />
                      <span>Watch on YouTube</span>
                      <ArrowUpRight size={12} />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 bg-[#181c22] text-zinc-200 hover:border-white/30 transition-colors font-sans"
                  >
                    {copied ? (
                      <Check size={13} className="text-emerald-400" />
                    ) : (
                      <Share2 size={13} />
                    )}
                    <span>{copied ? "Copied" : "Share"}</span>
                  </button>
                </div>
              </div>

              <h1 className="display-title text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-50 leading-[1.15]">
                {article.title}
              </h1>

              {article.excerpt && (
                <p className="text-base sm:text-lg text-zinc-300 leading-relaxed">
                  {article.excerpt}
                </p>
              )}

              {article.tags && article.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full border border-white/15 text-xs font-mono text-zinc-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Embedded Attached YouTube Video Walkthrough */}
            {ytId ? (
              <div className="space-y-2">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#b4c6ff]">
                  Attached Video Walkthrough
                </div>
                <div className="aspect-video w-full rounded-2xl overflow-hidden border border-white/[0.08] bg-[#181c22]">
                  <iframe
                    src={`https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1`}
                    title={article.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                </div>
              </div>
            ) : article.coverImage ? (
              <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden border border-white/[0.08] bg-[#181c22]">
                <img
                  src={resolveMediaUrl(article.coverImage, DEFAULT_BLOG_THUMBNAIL)}
                  alt={article.title}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const img = e.target as HTMLImageElement;
                    if (!img.dataset.fallbackApplied) {
                      img.dataset.fallbackApplied = "1";
                      img.src = DEFAULT_BLOG_THUMBNAIL;
                    }
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : null}

            <div className="rounded-2xl border border-white/[0.08] bg-[#181c22] p-6 sm:p-8">
              <ArticleMarkdownBody content={article.content} />
            </div>

            {recentArticles.length > 0 && (
              <div className="pt-8 space-y-4 border-t border-white/[0.08]">
                <h2 className="font-display text-lg font-bold text-zinc-50">
                  Continue Reading
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {recentArticles.map((rec) => (
                    <Link
                      key={rec.id || rec.slug}
                      to={`/blog/${rec.slug || rec.id}`}
                      className="group p-4 rounded-2xl border border-white/[0.08] bg-[#181c22] hover:border-white/20 transition-colors space-y-1.5"
                    >
                      <h3 className="font-display text-sm font-bold text-zinc-50 group-hover:text-[#b4c6ff] line-clamp-2">
                        {rec.title}
                      </h3>
                      <p className="text-xs text-zinc-400 line-clamp-2">
                        {rec.excerpt}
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
