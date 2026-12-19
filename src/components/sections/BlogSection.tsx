import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { apiService, BlogData, resolveMediaUrl, DEFAULT_BLOG_THUMBNAIL } from "../../services/api";

export default function BlogSection() {
  const [blogs, setBlogs] = useState<BlogData[]>(() => apiService.getInitialBlogs());

  useEffect(() => {
    apiService.getBlogs().then((data) => {
      if (data) setBlogs(data);
    });
  }, []);

  if (blogs.length === 0) return null;

  return (
    <section id="writing" aria-labelledby="blog-heading" className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
            Engineering Notes
          </p>
          <h2
            id="blog-heading"
            className="display-title text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mt-1"
          >
            Technical Articles &amp; Architecture
          </h2>
        </div>

        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
        >
          <span>All Articles ({blogs.length})</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {blogs.slice(0, 3).map((blog) => (
          <Link
            key={blog.id || blog.slug}
            to={`/blog/${blog.slug || blog.id}`}
            className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181c22] overflow-hidden transition-colors hover:border-zinc-300 dark:hover:border-zinc-700 flex flex-col justify-between"
          >
            <div>
              {blog.coverImage && (
                <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
                  <img
                    src={resolveMediaUrl(blog.coverImage, DEFAULT_BLOG_THUMBNAIL)}
                    alt={blog.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    onError={(e) => {
                      const img = e.target as HTMLImageElement;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = "1";
                        img.src = DEFAULT_BLOG_THUMBNAIL;
                      }
                    }}
                  />
                </div>
              )}

              <div className="p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                  <span>
                    {blog.createdAt
                      ? new Date(blog.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "Recent"}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{blog.readingTime || "5 min read"}</span>
                </div>

                <h3 className="font-display text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                  {blog.title}
                </h3>

                <p className="text-sm text-zinc-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
                  {blog.excerpt}
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-3 text-xs">
              <span className="font-mono text-zinc-500 dark:text-zinc-400 truncate">
                {(blog.tags || []).slice(0, 2).join(" · ")}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap shrink-0">
                <span>Read</span>
                <ArrowRight size={13} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
