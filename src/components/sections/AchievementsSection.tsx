import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Award, ArrowRight, ExternalLink, X } from "lucide-react";
import {
  AchievementData,
  SiteConfigData,
  resolveMediaUrl,
} from "../../services/api";

interface AchievementsSectionProps {
  achievements: AchievementData[];
  siteConfig?: SiteConfigData | null;
}

export default function AchievementsSection({
  achievements,
  siteConfig,
}: AchievementsSectionProps) {
  const [selected, setSelected] = useState<AchievementData | null>(null);

  if (!achievements || achievements.length === 0) return null;

  const eyebrow = siteConfig?.achievementsEyebrow || "05 — ACHIEVEMENTS & CERTIFICATIONS";
  const heading = siteConfig?.achievementsTitle || "Credentials, awards & certifications";

  return (
    <section id="achievements" aria-labelledby="achievements-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#b4c6ff]">
            {eyebrow}
          </p>
          <h2
            id="achievements-heading"
            className="display-title text-2xl sm:text-4xl font-bold tracking-tight text-zinc-50"
          >
            {heading}
          </h2>
        </div>

        <Link
          to="/achievements"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#b4c6ff] hover:underline whitespace-nowrap shrink-0"
        >
          <span>All {achievements.length} credentials</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {achievements.slice(0, 6).map((item) => {
          const certImg = resolveMediaUrl(item.certificateImage);
          return (
            <article
              key={item.id || item.title}
              className="group rounded-2xl bg-[#181c22] border border-white/[0.08] overflow-hidden flex flex-col hover:border-[#b4c6ff]/40 transition-all duration-300 hover:-translate-y-0.5"
            >
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="block w-full p-2.5 pb-0 text-left focus-visible:outline-none"
                aria-label={`View certificate for ${item.title}`}
              >
                <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#121518] border border-white/[0.06] flex items-center justify-center">
                  {certImg ? (
                    <img
                      src={certImg}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-1.5 text-zinc-600">
                      <Award size={32} className="text-[#b4c6ff]/50" />
                      <span className="font-mono text-[10px] uppercase tracking-widest">
                        {item.category || "Achievement"}
                      </span>
                    </div>
                  )}
                </div>
              </button>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <h3
                    onClick={() => setSelected(item)}
                    className="font-display text-lg font-bold text-zinc-50 leading-snug cursor-pointer group-hover:text-[#b4c6ff] transition-colors"
                  >
                    {item.title}
                  </h3>

                  <p className="text-xs font-medium text-zinc-400">
                    {item.issuer}
                  </p>

                  <p className="text-sm text-zinc-400/90 leading-relaxed pt-1 line-clamp-3">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-zinc-500 tabular-nums">
                    {item.date}
                  </span>

                  {item.credentialUrl ? (
                    <a
                      href={item.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#b4c6ff] hover:text-[#d5e0ff] transition-colors"
                    >
                      <span>Verify</span>
                      <ExternalLink size={12} />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelected(item)}
                      className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 hover:text-[#b4c6ff] transition-colors"
                    >
                      Details
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Certificate Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="relative w-full max-w-2xl rounded-2xl border border-white/10 bg-[#181c22] p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute right-4 top-4 w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center text-zinc-400 hover:text-zinc-100"
              aria-label="Close certificate details"
            >
              <X size={18} />
            </button>

            <div className="space-y-1.5 pr-10">
              <div className="font-mono text-xs uppercase tracking-wider text-[#b4c6ff]">
                {selected.category || "Achievement"} · {selected.date}
              </div>
              <h3 className="display-title text-2xl font-bold text-zinc-50">
                {selected.title}
              </h3>
              <p className="text-sm font-medium text-zinc-400">
                Issued by {selected.issuer}
                {selected.credentialId ? ` · ID: ${selected.credentialId}` : ""}
              </p>
            </div>

            {resolveMediaUrl(selected.certificateImage) && (
              <div className="rounded-xl overflow-hidden border border-white/10 bg-[#121518]">
                <img
                  src={resolveMediaUrl(selected.certificateImage)}
                  alt={selected.title}
                  className="w-full max-h-[440px] object-contain mx-auto"
                />
              </div>
            )}

            <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
              {selected.description}
            </p>

            {selected.credentialUrl && (
              <div className="pt-2">
                <a
                  href={selected.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[#b4c6ff] hover:bg-[#c8d6ff] text-[#10141c] transition-colors"
                >
                  <span>Verify Official Credential</span>
                  <ExternalLink size={14} />
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
