import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ProfileData,
  SiteConfigData,
  apiService,
  getDownloadableCvUrl,
} from "../../services/api";

type CleanFooterProps = {
  profile?: ProfileData | null;
  siteConfig?: SiteConfigData | null;
};

export default function CleanFooter({ profile, siteConfig }: CleanFooterProps) {
  const currentYear = new Date().getFullYear();
  const [liveConfig, setLiveConfig] = useState<SiteConfigData>(
    () => siteConfig || apiService.getInitialSiteConfig()
  );

  useEffect(() => {
    if (siteConfig) {
      setLiveConfig(siteConfig);
      return;
    }
    const sync = () => {
      apiService.getSiteConfig().then((cfg) => setLiveConfig(cfg));
    };
    sync();
    window.addEventListener("portfolio:updated", sync);
    return () => window.removeEventListener("portfolio:updated", sync);
  }, [siteConfig]);

  useEffect(() => {
    apiService.recordVisit();
  }, []);

  const ctaTitle = liveConfig?.ctaTitle || "Building a mobile team?";
  const ctaSubtitle = liveConfig?.ctaSubtitle || "Happy to talk lead and staff roles.";

  return (
    <footer className="mt-20">
      {/* CTA Banner Card */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-14">
        <div className="rounded-2xl bg-[#181c22] border border-white/[0.08] px-6 sm:px-10 py-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="display-title text-2xl sm:text-3xl font-bold tracking-tight text-zinc-50">
              {ctaTitle}
            </h2>
            <p className="text-sm sm:text-base text-zinc-400">
              {ctaSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-sm font-semibold bg-[#b4c6ff] hover:bg-[#c8d6ff] text-[#10141c] transition-colors whitespace-nowrap"
            >
              Let&apos;s talk
            </Link>

            {profile?.resumeUrl ? (
              <a
                href={getDownloadableCvUrl(profile.resumeUrl)}
                download="MD_Rakibul_Hasan_CV.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-sm font-medium border border-white/15 hover:border-white/30 text-zinc-100 hover:bg-white/[0.04] transition-colors whitespace-nowrap"
              >
                View resume
              </a>
            ) : (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-sm font-medium border border-white/15 hover:border-white/30 text-zinc-100 hover:bg-white/[0.04] transition-colors whitespace-nowrap"
              >
                View resume
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Minimal Bottom Footer Row */}
      <div className="border-t border-white/[0.08] bg-[#121518]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm text-zinc-500">
          <span>
            &copy; {currentYear} {profile?.name || "MD. Rakibul Hasan"}
          </span>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-5 sm:gap-6">
            <Link to="/projects" className="hover:text-zinc-200 transition-colors">
              Work
            </Link>
            <Link to="/ventures" className="hover:text-zinc-200 transition-colors">
              Ventures
            </Link>
            <Link to="/blog" className="hover:text-zinc-200 transition-colors">
              Writing
            </Link>
            <Link to="/resume" className="hover:text-zinc-200 transition-colors">
              Resume
            </Link>
            <Link to="/achievements" className="hover:text-zinc-200 transition-colors">
              Achievements
            </Link>
            <Link to="/contact" className="hover:text-zinc-200 transition-colors">
              Contact
            </Link>
            {profile?.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-zinc-200 transition-colors"
              >
                LinkedIn
              </a>
            )}
            {profile?.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-zinc-200 transition-colors"
              >
                GitHub
              </a>
            )}
            <Link to="/admin" className="hover:text-zinc-200 transition-colors">
              Admin
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
