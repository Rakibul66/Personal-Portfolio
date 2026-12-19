import React, { useState, useEffect } from "react";
import { ArrowUpRight, Flame } from "lucide-react";
import Header from "../components/sections/Header";
import CleanFooter from "../components/sections/CleanFooter";
import Pagination from "../components/ui/Pagination";
import {
  apiService,
  VentureData,
  ProfileData,
  SiteConfigData,
  resolveMediaUrl,
  DEFAULT_PROJECT_THUMBNAIL,
} from "../services/api";

const VENTURES_PER_PAGE = 6;

export default function VenturesPage() {
  const [ventures, setVentures] = useState<VentureData[]>(() =>
    apiService.getInitialVentures()
  );
  const [profile, setProfile] = useState<ProfileData>(() =>
    apiService.getInitialProfile()
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(() =>
    apiService.getInitialSiteConfig()
  );
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const load = () => {
      Promise.all([
        apiService.getVentures(),
        apiService.getProfile(),
        apiService.getSiteConfig(),
      ])
        .then(([vList, prof, cfg]) => {
          if (vList && Array.isArray(vList)) setVentures(vList);
          if (prof) setProfile(prof);
          if (cfg) setSiteConfig(cfg);
        })
        .finally(() => setLoading(false));
    };
    load();
    window.addEventListener("portfolio:updated", load);
    return () => window.removeEventListener("portfolio:updated", load);
  }, []);

  const totalPages = Math.ceil(ventures.length / VENTURES_PER_PAGE);
  const paginatedVentures = ventures.slice(
    (currentPage - 1) * VENTURES_PER_PAGE,
    currentPage * VENTURES_PER_PAGE
  );

  return (
    <div className="min-h-screen bg-[#121518] text-zinc-100 font-sans">
      <Header brandName={profile?.name} profile={profile} siteConfig={siteConfig} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-20 space-y-10">
        <div className="space-y-3 pb-6 border-b border-white/[0.08]">
          <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#b4c6ff]">
            Founded &amp; Operated
          </p>
          <h1 className="display-title text-3xl sm:text-5xl font-bold tracking-tight text-zinc-50">
            In-House Ventures &amp; Platforms
          </h1>
          <p className="text-base text-zinc-400 max-w-2xl">
            Self-funded software products, digital marketplaces, and commercial platforms.
          </p>
        </div>

        {!loading && ventures.length === 0 && (
          <div className="text-center py-20 border border-dashed border-white/[0.08] rounded-2xl p-8 bg-[#181c22]">
            <Flame size={36} className="mx-auto text-zinc-500 mb-3" />
            <h2 className="display-title text-lg font-bold text-zinc-50">
              No ventures registered yet
            </h2>
          </div>
        )}

        {!loading && ventures.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedVentures.map((venture) => (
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

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                      <span>{venture.category || "Venture"}</span>
                      {venture.revenue && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-emerald-400">
                            {venture.revenue}
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="display-title text-lg font-bold text-zinc-50">
                      {venture.title}
                    </h2>
                    {venture.tagline && (
                      <p className="text-xs font-medium text-zinc-400">
                        {venture.tagline}
                      </p>
                    )}
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      {venture.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-white/[0.06]">
                  <a
                    href={venture.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-xs font-semibold bg-[#b4c6ff] hover:bg-[#c8d6ff] text-[#10141c] transition-colors"
                  >
                    <span>{venture.linkText || "Visit Venture"}</span>
                    <ArrowUpRight size={13} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </main>

      <CleanFooter profile={profile} siteConfig={siteConfig} />
    </div>
  );
}
