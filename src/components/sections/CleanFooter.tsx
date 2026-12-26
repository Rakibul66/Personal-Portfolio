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
  hideCtaBanner?: boolean;
};

export default function CleanFooter({ profile, siteConfig, hideCtaBanner = false }: CleanFooterProps) {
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
    <footer className={hideCtaBanner ? "mt-6" : "mt-16"}>
      {/* Minimal Bottom Footer Row */}
      <div className="border-t border-white/[0.08] bg-[#121518]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm text-zinc-500">
          <span>
            &copy; {currentYear} {profile?.name || "MD. Rakibul Hasan"}
          </span>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-5 sm:gap-6">
            <Link to="/projects" className="hover:text-zinc-200 transition-colors">
              Projects
            </Link>
            <Link to="/ventures" className="hover:text-zinc-200 transition-colors">
              Ventures
            </Link>
            <Link to="/resume" className="hover:text-zinc-200 transition-colors">
              Career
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
