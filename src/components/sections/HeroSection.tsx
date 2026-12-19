import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Linkedin, Github, Mail, Briefcase, Download } from "lucide-react";
import {
  ProfileData,
  SiteConfigData,
  resolveMediaUrl,
  getDownloadableCvUrl,
} from "../../services/api";

interface HeroSectionProps {
  profile: ProfileData | null;
  siteConfig?: SiteConfigData | null;
  onOpenHireDialog?: () => void;
}

export default function HeroSection({
  profile,
  siteConfig,
  onOpenHireDialog,
}: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!profile) return null;

  const avatarSrc = resolveMediaUrl(profile.avatarUrl);
  const initials = (profile.name || "RH")
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const metrics =
    siteConfig?.heroMetrics && siteConfig.heroMetrics.length > 0
      ? siteConfig.heroMetrics
      : [
          { value: "5+ Years", caption: "production mobile engineering" },
          { value: "142+", caption: "global client deliveries" },
          { value: "5k+", caption: "daily active radio listeners" },
          { value: "30+", caption: "countries reached" },
        ];

  const availability = siteConfig?.availabilityText || "Open to opportunities";
  const roleSuffix = siteConfig?.roleCompany ? ` · ${siteConfig.roleCompany}` : "";

  return (
    <section aria-labelledby="hero-heading" className="pt-10 sm:pt-14 pb-4 space-y-8">
      {/* Top Identity Row: Circular Avatar + Status + Name & Subtitle */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-8">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border border-white/15 bg-[#181c22] shrink-0 flex items-center justify-center">
          {avatarSrc && !imgFailed ? (
            <img
              src={avatarSrc}
              alt={profile.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <span className="font-display text-2xl font-bold text-zinc-400">
              {initials}
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          {availability && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/25 bg-emerald-500/[0.08] text-emerald-400 font-mono text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              <span>{availability}</span>
            </div>
          )}

          <h1
            id="hero-heading"
            className="display-title text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-zinc-50 leading-[1.06]"
          >
            {profile.name}
          </h1>

          <p className="text-base sm:text-lg text-zinc-400">
            {profile.title}
            {roleSuffix}
          </p>
        </div>
      </div>

      {/* 4-Column Hairline Metadata Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-white/[0.08] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
        <div className="py-4 pr-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            Experience
          </div>
          <div className="mt-1.5 text-sm text-zinc-200">
            {siteConfig?.metaExperience || "5+ years"}
          </div>
        </div>

        <div className="py-4 sm:px-5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            Domains
          </div>
          <div className="mt-1.5 text-sm text-zinc-200">
            {siteConfig?.metaDomains || "Fintech · Media · SaaS"}
          </div>
        </div>

        <div className="py-4 sm:px-5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            Stack
          </div>
          <div className="mt-1.5 text-sm text-zinc-200">
            {siteConfig?.metaStack || "Flutter · Kotlin · SwiftUI · NestJS"}
          </div>
        </div>

        <div className="py-4 sm:pl-5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            Based In
          </div>
          <div className="mt-1.5 text-sm text-zinc-200">
            {siteConfig?.metaLocation || `${profile.location || "Bangladesh"} · UTC+6 · remote`}
          </div>
        </div>
      </div>

      {/* Primary Action Buttons + Minimal Social Links */}
      <div className="flex flex-wrap items-center gap-3.5">
        {profile.resumeUrl ? (
          <a
            href={getDownloadableCvUrl(profile.resumeUrl)}
            download="MD_Rakibul_Hasan_CV.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold bg-[#b4c6ff] hover:bg-[#c8d6ff] text-[#10141c] transition-colors whitespace-nowrap shrink-0"
          >
            <Download size={15} />
            <span>Download resume</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold bg-[#b4c6ff] hover:bg-[#c8d6ff] text-[#10141c] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Download resume</span>
          </button>
        )}

        <Link
          to="/contact"
          className="inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-medium border border-white/15 hover:border-white/30 text-zinc-100 hover:bg-white/[0.04] transition-colors whitespace-nowrap shrink-0"
        >
          Get in touch
        </Link>

        <div className="flex items-center gap-4 pl-2">
          {profile.linkedinUrl && (
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <Linkedin size={18} />
            </a>
          )}
          {profile.githubUrl && (
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <Github size={18} />
            </a>
          )}
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email"
              className="text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <Mail size={18} />
            </a>
          )}
          {onOpenHireDialog && (
            <button
              type="button"
              onClick={onOpenHireDialog}
              aria-label="Direct marketplaces"
              title="Direct marketplaces"
              className="text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <Briefcase size={18} />
            </button>
          )}
        </div>
      </div>

      {/* 4 Rounded Metric Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
        {metrics.map((stat, idx) => (
          <div
            key={`${stat.value}-${idx}`}
            className="rounded-2xl bg-[#181c22] border border-white/[0.07] p-5 sm:p-6"
          >
            <div className="display-title text-3xl sm:text-[34px] font-bold text-zinc-50 tabular-nums leading-none">
              {stat.value}
            </div>
            <div className="mt-2.5 text-xs sm:text-sm text-zinc-400">
              {stat.caption}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
