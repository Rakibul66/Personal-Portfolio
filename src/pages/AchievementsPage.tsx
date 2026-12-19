import React, { useState, useEffect, useMemo } from "react";
import { Award, ArrowUpRight, X } from "lucide-react";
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

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-16 space-y-10">
        <div className="space-y-4">
          <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#b4c6ff]">
            ACHIEVEMENTS &amp; CERTIFICATES
          </p>
          <h1 className="display-title text-4xl sm:text-5xl font-bold tracking-tight text-zinc-50 max-w-2xl leading-[1.08]">
            Verified credentials, awards &amp; milestones
          </h1>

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
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#181c22] p-12 text-center text-sm text-zinc-400">
            No achievements posted in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((item) => {
              const certImg = resolveMediaUrl(item.certificateImage);
              return (
                <article
                  key={item.id || item.title}
                  className="rounded-2xl border border-white/[0.08] bg-[#181c22] overflow-hidden flex flex-col justify-between hover:border-white/20 transition-colors"
                >
                  {certImg ? (
                    <button
                      type="button"
                      onClick={() => setActiveCert(item)}
                      className="aspect-[16/9] w-full overflow-hidden bg-[#121518] border-b border-white/[0.06]"
                    >
                      <img
                        src={certImg}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ) : null}

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                          {item.category || "Certification"} · {item.date}
                        </span>
                        {!certImg && (
                          <Award size={16} className="text-[#b4c6ff]" />
                        )}
                      </div>

                      <h2 className="display-title text-xl font-bold text-zinc-50">
                        {item.title}
                      </h2>

                      <p className="text-xs font-semibold text-[#b4c6ff]">
                        {item.issuer}
                      </p>

                      <p className="text-sm text-zinc-400 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => setActiveCert(item)}
                        className="font-semibold text-zinc-200 hover:text-[#b4c6ff] transition-colors"
                      >
                        Inspect full details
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
                </article>
              );
            })}
          </div>
        )}
      </main>

      {activeCert && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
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
                {activeCert.category || "Certification"} · {activeCert.date}
              </div>
              <h3 className="display-title text-2xl font-bold text-zinc-50">
                {activeCert.title}
              </h3>
              <p className="text-sm text-zinc-400">
                Issued by {activeCert.issuer}
                {activeCert.credentialId
                  ? ` · Credential ID: ${activeCert.credentialId}`
                  : ""}
              </p>
            </div>

            {resolveMediaUrl(activeCert.certificateImage) && (
              <div className="rounded-xl overflow-hidden border border-white/10 bg-[#121518]">
                <img
                  src={resolveMediaUrl(activeCert.certificateImage)}
                  alt={activeCert.title}
                  className="w-full max-h-[440px] object-contain mx-auto"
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
                  <ArrowUpRight size={15} />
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
