import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Award, ArrowRight, ArrowUpRight, X } from "lucide-react";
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {achievements.slice(0, 4).map((item) => {
          const certImg = resolveMediaUrl(item.certificateImage);
          return (
            <div
              key={item.id || item.title}
              className="rounded-2xl bg-[#181c22] border border-white/[0.08] p-6 flex flex-col justify-between gap-4 hover:border-white/20 transition-colors"
            >
              <div className="flex items-start gap-4">
                {certImg ? (
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="w-20 h-16 rounded-lg overflow-hidden border border-white/10 bg-[#121518] shrink-0"
                    aria-label={`View certificate for ${item.title}`}
                  >
                    <img
                      src={certImg}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ) : (
                  <div className="w-11 h-11 rounded-xl border border-white/10 bg-[#121518] flex items-center justify-center text-[#b4c6ff] shrink-0">
                    <Award size={20} />
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    <span>{item.category || "Certification"}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.date}</span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-zinc-50">
                    {item.title}
                  </h3>

                  <p className="text-xs font-medium text-[#b4c6ff]">
                    {item.issuer}
                  </p>
                </div>
              </div>

              <p className="text-sm text-zinc-400 leading-relaxed line-clamp-3">
                {item.description}
              </p>

              <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  className="font-semibold text-zinc-200 hover:text-[#b4c6ff] transition-colors"
                >
                  View details
                </button>

                <div className="flex items-center gap-3">
                  {item.credentialId && (
                    <span className="font-mono text-zinc-500">
                      ID: {item.credentialId}
                    </span>
                  )}
                  {item.credentialUrl && (
                    <a
                      href={item.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#b4c6ff] hover:underline"
                    >
                      <span>Verify</span>
                      <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Certificate Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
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
                {selected.category || "Certification"} · {selected.date}
              </div>
              <h3 className="display-title text-2xl font-bold text-zinc-50">
                {selected.title}
              </h3>
              <p className="text-sm font-medium text-zinc-400">
                Issued by {selected.issuer}
                {selected.credentialId ? ` · Credential ID: ${selected.credentialId}` : ""}
              </p>
            </div>

            {resolveMediaUrl(selected.certificateImage) && (
              <div className="rounded-xl overflow-hidden border border-white/10 bg-[#121518]">
                <img
                  src={resolveMediaUrl(selected.certificateImage)}
                  alt={selected.title}
                  className="w-full max-h-[420px] object-contain mx-auto"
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
                  <ArrowUpRight size={15} />
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
