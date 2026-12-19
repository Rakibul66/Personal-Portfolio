import React, { useState, useEffect } from "react";
import { ExternalLink, X } from "lucide-react";
import * as Data from "./data/portfolioData";
import Header from "./components/sections/Header";
import HeroSection from "./components/sections/HeroSection";
import SkillsMatrixSection from "./components/sections/SkillsMatrixSection";
import AcademicAndExperienceSection from "./components/sections/AcademicAndExperienceSection";
import SelectedWorks from "./components/sections/SelectedWorks";
import InHouseVenturesSection from "./components/sections/InHouseVenturesSection";
import AchievementsSection from "./components/sections/AchievementsSection";
import ClientReviewsSection from "./components/sections/ClientReviewsSection";
import CleanFooter from "./components/sections/CleanFooter";
import {
  apiService,
  ProjectData,
  ExperienceData,
  ProfileData,
  ReferenceData,
  SiteConfigData,
  SkillGroupData,
  AchievementData,
} from "./services/api";

type HireDialogProps = {
  open: boolean;
  onClose: () => void;
};

function HireDialog({ open, onClose }: HireDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="hire-dialog-title"
        className="relative w-full max-w-lg rounded-2xl border border-white/[0.08] bg-[#181c22] p-6 sm:p-8 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:text-zinc-100 transition-colors"
          aria-label="Close direct marketplaces"
        >
          <X size={18} />
        </button>

        <h3
          id="hire-dialog-title"
          className="font-display text-xl font-bold text-zinc-50 mb-1.5"
        >
          Direct Collaboration &amp; Products
        </h3>
        <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
          Available for mobile engineering, Flutter product architecture, and full-stack delivery.
        </p>

        <div className="space-y-3">
          {Data.hireMarketplaces.map((marketplace) => {
            const Icon = marketplace.icon;
            const inner = (
              <>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#121518] text-[#b4c6ff]">
                  <Icon size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-zinc-100">
                    {marketplace.label}
                  </span>
                  <span className="mt-0.5 block text-xs text-zinc-400">
                    {marketplace.info}
                  </span>
                </span>
                {marketplace.href ? (
                  <ExternalLink size={15} className="text-zinc-400" />
                ) : null}
              </>
            );

            if (!marketplace.href) {
              return (
                <div
                  key={marketplace.label}
                  className="flex items-center gap-4 border border-white/[0.08] bg-[#121518]/60 p-3.5 rounded-xl opacity-60"
                  aria-disabled="true"
                >
                  {inner}
                </div>
              );
            }

            return (
              <a
                key={marketplace.label}
                href={marketplace.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-4 border border-white/[0.08] bg-[#121518]/60 p-3.5 rounded-xl transition-colors hover:border-[#b4c6ff]/40 hover:bg-white/[0.03]"
              >
                {inner}
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [isHireDialogOpen, setIsHireDialogOpen] = useState(false);

  const [liveProjects, setLiveProjects] = useState<ProjectData[]>(() =>
    apiService.getInitialProjects()
  );
  const [liveExperiences, setLiveExperiences] = useState<ExperienceData[]>(() =>
    apiService.getInitialExperiences()
  );
  const [liveProfile, setLiveProfile] = useState<ProfileData>(() =>
    apiService.getInitialProfile()
  );
  const [liveSiteConfig, setLiveSiteConfig] = useState<SiteConfigData>(() =>
    apiService.getInitialSiteConfig()
  );
  const [liveSkillGroups, setLiveSkillGroups] = useState<SkillGroupData[]>(() =>
    apiService.getInitialSkillGroups()
  );
  const [liveAchievements, setLiveAchievements] = useState<AchievementData[]>(() =>
    apiService.getInitialAchievements()
  );
  const [liveReviews, setLiveReviews] = useState<ReferenceData[]>(() =>
    apiService.getInitialReferences()
  );

  useEffect(() => {
    let isMounted = true;

    const loadAll = () => {
      apiService.getProjects().then((data) => {
        if (data && isMounted) setLiveProjects(data);
      });
      apiService.getExperiences().then((data) => {
        if (data && isMounted) setLiveExperiences(data);
      });
      apiService.getProfile().then((data) => {
        if (data && isMounted) setLiveProfile(data);
      });
      apiService.getSiteConfig().then((data) => {
        if (data && isMounted) setLiveSiteConfig(data);
      });
      apiService.getSkillGroups().then((data) => {
        if (data && isMounted) setLiveSkillGroups(data);
      });
      apiService.getAchievements().then((data) => {
        if (data && isMounted) setLiveAchievements(data);
      });
      apiService.getReferences().then((data) => {
        if (data && isMounted) setLiveReviews(data);
      });
    };

    loadAll();
    window.addEventListener("portfolio:updated", loadAll);

    return () => {
      isMounted = false;
      window.removeEventListener("portfolio:updated", loadAll);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#121518] text-zinc-100 font-sans">
      <Header
        brandName={liveProfile?.name}
        profile={liveProfile}
        siteConfig={liveSiteConfig}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pb-10 space-y-20">
        {/* 1. Executive Hero & Career Proof */}
        <HeroSection
          profile={liveProfile}
          siteConfig={liveSiteConfig}
          onOpenHireDialog={() => setIsHireDialogOpen(true)}
        />

        {/* 2. Career Arc Gantt Timeline */}
        <AcademicAndExperienceSection
          liveExperiences={liveExperiences}
          siteConfig={liveSiteConfig}
        />

        {/* 3. Technical Stack */}
        <SkillsMatrixSection skillGroups={liveSkillGroups} />

        {/* 4. Selected Work (4-Column Impact Grid) */}
        <SelectedWorks projects={liveProjects} siteConfig={liveSiteConfig} />

        {/* 5. In-House Ventures & Platforms */}
        <InHouseVenturesSection />

        {/* 6. Achievements & Certifications */}
        <AchievementsSection
          achievements={liveAchievements}
          siteConfig={liveSiteConfig}
        />

        {/* 7. Client & Leadership Endorsements */}
        {liveReviews.length > 0 && <ClientReviewsSection reviews={liveReviews} />}
      </main>

      <CleanFooter profile={liveProfile} siteConfig={liveSiteConfig} />
      <HireDialog open={isHireDialogOpen} onClose={() => setIsHireDialogOpen(false)} />
    </div>
  );
}
