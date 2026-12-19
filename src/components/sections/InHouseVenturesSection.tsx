import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { apiService, VentureData, resolveMediaUrl, DEFAULT_PROJECT_THUMBNAIL } from "../../services/api";

export default function InHouseVenturesSection() {
  const [ventures, setVentures] = useState<VentureData[]>(() => apiService.getInitialVentures());

  useEffect(() => {
    const load = () => {
      apiService.getVentures().then((data) => {
        if (data) setVentures(data);
      });
    };
    load();
    window.addEventListener("portfolio:updated", load);
    return () => window.removeEventListener("portfolio:updated", load);
  }, []);

  if (ventures.length === 0) return null;

  return (
    <section id="ventures" aria-labelledby="ventures-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#b4c6ff]">
            04 — FOUNDED &amp; OPERATED
          </p>
          <h2
            id="ventures-heading"
            className="display-title text-2xl sm:text-4xl font-bold tracking-tight text-zinc-50"
          >
            In-House Ventures &amp; Platforms
          </h2>
        </div>

        <Link
          to="/ventures"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#b4c6ff] hover:underline whitespace-nowrap shrink-0"
        >
          <span>All {ventures.length} ventures</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {ventures.slice(0, 3).map((venture) => (
          <article
            key={venture.id || venture.title}
            className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#181c22] overflow-hidden hover:border-white/20 transition-colors"
          >
            <div>
              {venture.imageUrl && (
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#121518] border-b border-white/[0.08]">
                  <img
                    src={resolveMediaUrl(venture.imageUrl, DEFAULT_PROJECT_THUMBNAIL)}
                    alt={venture.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const img = e.target as HTMLImageElement;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = "1";
                        img.src = DEFAULT_PROJECT_THUMBNAIL;
                      }
                    }}
                  />
                </div>
              )}

              <div className="p-5 space-y-2.5">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  <span>{venture.category || "In-House Venture"}</span>
                  {venture.status && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-emerald-400">
                        {venture.status}
                      </span>
                    </>
                  )}
                </div>

                <div>
                  <h3 className="display-title text-lg font-bold text-zinc-50">
                    {venture.title}
                  </h3>
                  {venture.tagline && (
                    <p className="text-xs font-medium text-zinc-400 mt-0.5">
                      {venture.tagline}
                    </p>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed line-clamp-3">
                  {venture.description}
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-white/[0.06] flex items-center justify-between text-xs">
              <span className="font-mono text-zinc-500">
                {venture.revenue || "Production"}
              </span>

              <a
                href={venture.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#b4c6ff] hover:underline whitespace-nowrap"
              >
                <span>{venture.linkText || "Visit"}</span>
                <ArrowUpRight size={13} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
