import React, { useState, useEffect, useMemo } from "react";
import { Award, ExternalLink, X } from "lucide-react";
import Header from "../components/sections/Header";
import CleanFooter from "../components/sections/CleanFooter";
import {
  apiService,
  AchievementData,
  ProfileData,
  SiteConfigData,
  resolveMediaUrl,
} from "../services/api";

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<AchievementData[]>(() =>
    apiService.getInitialAchievements()
  );
  const [profile, setProfile] = useState<ProfileData>(() =>
    apiService.getInitialProfile()
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(() =>
    apiService.getInitialSiteConfig()
  );
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeCert, setActiveCert] = useState<AchievementData | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const load = () => {
      apiService.getAchievements().then((data) => data && setAchievements(data));
      apiService.getProfile().then((prof) => prof && setProfile(prof));
      apiService.getSiteConfig().then((cfg) => cfg && setSiteConfig(cfg));
    };
    load();
    window.addEventListener("portfolio:updated", load);
    return () => window.removeEventListener("portfolio:updated", load);
  }, []);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    achievements.forEach((a) => {
      const cat = a.category || "Certification";
      map.set(cat, (map.get(cat) || 0) + 1);
    });
    return [
      { label: "All", count: achievements.length },
      ...Array.from(map.entries()).map(([label, count]) => ({ label, count })),
    ];
  }, [achievements]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return achievements;
    return achievements.filter(
      (a) => (a.category || "Certification") === selectedCategory
    );
  }, [achievements, selectedCategory]);

  return (
    <div className="min-h-screen bg-[#121518] text-zinc-100 font-sans">
      <Header
        brandName={profile?.name}
        profile={profile}
        siteConfig={siteConfig}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 space-y-10">
        <div className="space-y-4">
          <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#b4c6ff]">
            — RECOGNITION
          </p>
          <h1 className="display-title text-4xl sm:text-5xl font-bold tracking-tight text-zinc-50 leading-[1.08]">
            Achievements &amp; <span className="text-[#b4c6ff]">credentials</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 max-w-2xl">
            Awards, certifications, features, and milestones worth marking.
          </p>

          {categoryCounts.length > 2 && (
            <div
              role="tablist"
              aria-label="Filter achievements by category"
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
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#181c22] p-12 text-center text-sm text-zinc-400">
            No achievements posted in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => {
              const certImg = resolveMediaUrl(item.certificateImage);
              return (
                <article
                  key={item.id || item.title}
                  className="group rounded-2xl border border-white/[0.08] bg-[#181c22] overflow-hidden flex flex-col hover:border-[#b4c6ff]/40 transition-all duration-300 hover:-translate-y-0.5 shadow-lg shadow-black/20"
                >
                  {/* Top Image Frame */}
                  <button
                    type="button"
                    onClick={() => setActiveCert(item)}
                    className="block w-full p-2.5 pb-0 text-left focus-visible:outline-none"
                    aria-label={`View full details for ${item.title}`}
                  >
                    <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#121518] border border-white/[0.06] flex items-center justify-center">
                      {certImg ? (
                        <img
                          src={certImg}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-2 text-zinc-600">
                          <Award size={36} className="text-[#b4c6ff]/50" />
                          <span className="font-mono text-[10px] uppercase tracking-widest">
                            {item.category || "Achievement"}
                          </span>
                        </div>
                      )}
                    </div>
                  </button>

                  {/* Card Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-1.5">
                      <h2
                        onClick={() => setActiveCert(item)}
                        className="display-title text-lg font-bold text-zinc-50 leading-snug cursor-pointer group-hover:text-[#b4c6ff] transition-colors"
                      >
                        {item.title}
                      </h2>

                      <p className="text-xs font-medium text-zinc-400">
                        {item.issuer}
                      </p>

                      <p className="text-sm text-zinc-400/90 leading-relaxed pt-1 line-clamp-3">
                        {item.description}
                      </p>
                    </div>

                    {/* Footer: Date + Verify */}
                    <div className="pt-3.5 border-t border-white/[0.06] flex items-center justify-between gap-3">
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
                          onClick={() => setActiveCert(item)}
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
        )}
      </main>

      {activeCert && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setActiveCert(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="relative w-full max-w-2xl rounded-2xl border border-white/10 bg-[#181c22] p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveCert(null)}
              className="absolute right-4 top-4 w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center text-zinc-400 hover:text-zinc-100"
              aria-label="Close certificate details"
            >
              <X size={18} />
            </button>

            <div className="space-y-1.5 pr-10">
              <div className="font-mono text-xs uppercase tracking-wider text-[#b4c6ff]">
                {activeCert.category || "Achievement"} · {activeCert.date}
              </div>
              <h3 className="display-title text-2xl font-bold text-zinc-50">
                {activeCert.title}
              </h3>
              <p className="text-sm text-zinc-400">
                Issued by {activeCert.issuer}
                {activeCert.credentialId
                  ? ` · ID: ${activeCert.credentialId}`
                  : ""}
              </p>
            </div>

            {resolveMediaUrl(activeCert.certificateImage) && (
              <div className="rounded-xl overflow-hidden border border-white/10 bg-[#121518]">
                <img
                  src={resolveMediaUrl(activeCert.certificateImage)}
                  alt={activeCert.title}
                  className="w-full max-h-[460px] object-contain mx-auto"
                />
              </div>
            )}

            <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
              {activeCert.description}
            </p>

            {activeCert.credentialUrl && (
              <div className="pt-2">
                <a
                  href={activeCert.credentialUrl}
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

      <CleanFooter profile={profile} siteConfig={siteConfig} />
    </div>
  );
}
