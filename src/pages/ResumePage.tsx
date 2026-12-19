import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Download, ArrowRight, ArrowUpRight } from "lucide-react";
import Header from "../components/sections/Header";
import CleanFooter from "../components/sections/CleanFooter";
import {
  apiService,
  ProfileData,
  ExperienceData,
  SkillGroupData,
  AchievementData,
  SiteConfigData,
  getDownloadableCvUrl,
} from "../services/api";

export default function ResumePage() {
  const [profile, setProfile] = useState<ProfileData>(() =>
    apiService.getInitialProfile()
  );
  const [experiences, setExperiences] = useState<ExperienceData[]>(() =>
    apiService.getInitialExperiences()
  );
  const [skillGroups, setSkillGroups] = useState<SkillGroupData[]>(() =>
    apiService.getInitialSkillGroups()
  );
  const [achievements, setAchievements] = useState<AchievementData[]>(() =>
    apiService.getInitialAchievements()
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(() =>
    apiService.getInitialSiteConfig()
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const load = () => {
      apiService.getProfile().then((p) => p && setProfile(p));
      apiService.getExperiences().then((e) => e && setExperiences(e));
      apiService.getSkillGroups().then((s) => s && setSkillGroups(s));
      apiService.getAchievements().then((a) => a && setAchievements(a));
      apiService.getSiteConfig().then((c) => c && setSiteConfig(c));
    };
    load();
    window.addEventListener("portfolio:updated", load);
    return () => window.removeEventListener("portfolio:updated", load);
  }, []);

  const workExperiences = experiences.filter((e) => e.type !== "EDUCATION");
  const educations = experiences.filter((e) => e.type === "EDUCATION");
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-[#121518] text-zinc-100 font-sans">
      <Header
        brandName={profile?.name}
        profile={profile}
        siteConfig={siteConfig}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-16 space-y-16">
        {/* Top Resume Intro */}
        <section className="space-y-5">
          <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#b4c6ff]">
            RESUME · UPDATED {currentYear}
          </p>

          <h1 className="display-title text-4xl sm:text-5xl font-bold tracking-tight text-zinc-50 leading-[1.06]">
            {profile.name}
          </h1>

          <p className="text-base sm:text-lg text-zinc-400 max-w-2xl leading-relaxed">
            {profile.bio || profile.headline}{" "}
            <span className="text-zinc-300">
              {siteConfig?.metaStack || "Flutter, Kotlin, SwiftUI, NestJS."}
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {profile.resumeUrl ? (
              <a
                href={getDownloadableCvUrl(profile.resumeUrl)}
                download="MD_Rakibul_Hasan_CV.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold bg-[#b4c6ff] hover:bg-[#c8d6ff] text-[#10141c] transition-colors"
              >
                <Download size={15} />
                <span>Download PDF</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold bg-[#b4c6ff] hover:bg-[#c8d6ff] text-[#10141c] transition-colors"
              >
                <Download size={15} />
                <span>Download PDF</span>
              </button>
            )}

            <Link
              to="/contact"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-sm font-medium border border-white/15 hover:border-white/30 text-zinc-100 hover:bg-white/[0.04] transition-colors"
            >
              Contact
            </Link>
          </div>
        </section>

        {/* EXPERIENCE */}
        {workExperiences.length > 0 && (
          <section aria-labelledby="exp-heading" className="space-y-4">
            <h2
              id="exp-heading"
              className="font-mono text-xs tracking-[0.14em] uppercase text-zinc-400 pb-3 border-b border-white/[0.08]"
            >
              EXPERIENCE
            </h2>

            <div className="divide-y divide-white/[0.08]">
              {workExperiences.map((exp, idx) => (
                <div
                  key={exp.id || idx}
                  className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8"
                >
                  <div className="md:col-span-3 space-y-1">
                    <div className="font-mono text-xs text-[#b4c6ff] tabular-nums">
                      {exp.period}
                    </div>
                    {exp.location && (
                      <div className="font-mono text-xs text-zinc-500">
                        {exp.location}
                      </div>
                    )}
                    {exp.type === "FREELANCE" && (
                      <div className="font-mono text-[11px] text-zinc-500">
                        Consulting
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-9 space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="display-title text-lg sm:text-xl font-bold text-zinc-50">
                        {exp.role}{" "}
                        <span className="font-normal text-zinc-400">
                          · {exp.company}
                        </span>
                      </h3>

                      <Link
                        to="/projects"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#b4c6ff] hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>Projects</span>
                        <ArrowRight size={12} />
                      </Link>
                    </div>

                    {exp.details && exp.details.length > 0 && (
                      <ul className="space-y-1.5 text-sm text-zinc-300 list-disc pl-4 marker:text-zinc-500">
                        {exp.details.map((line, i) => (
                          <li key={i} className="leading-relaxed">
                            {line}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SKILLS */}
        {skillGroups.length > 0 && (
          <section aria-labelledby="resume-skills-heading" className="space-y-6">
            <h2
              id="resume-skills-heading"
              className="font-mono text-xs tracking-[0.14em] uppercase text-zinc-400"
            >
              SKILLS
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {skillGroups.map((group) => (
                <div
                  key={group.id || group.title}
                  className="rounded-2xl bg-[#181c22] border border-white/[0.08] p-6 space-y-3"
                >
                  <h3 className="display-title text-base font-bold text-zinc-50">
                    {group.title}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {group.items.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* EDUCATION */}
        {educations.length > 0 && (
          <section aria-labelledby="edu-heading" className="space-y-4">
            <h2
              id="edu-heading"
              className="font-mono text-xs tracking-[0.14em] uppercase text-zinc-400 pb-3 border-b border-white/[0.08]"
            >
              EDUCATION
            </h2>

            <div className="divide-y divide-white/[0.08]">
              {educations.map((edu, idx) => (
                <div
                  key={edu.id || idx}
                  className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8"
                >
                  <div className="md:col-span-3 font-mono text-xs text-zinc-500 tabular-nums">
                    {edu.period}
                  </div>
                  <div className="md:col-span-9 space-y-1">
                    <h3 className="display-title text-base sm:text-lg font-bold text-zinc-50">
                      {edu.role}
                    </h3>
                    <p className="text-sm text-zinc-400">
                      {edu.company}
                      {edu.details && edu.details.length > 0
                        ? ` · ${edu.details.join(" · ")}`
                        : ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CERTIFICATIONS & ACHIEVEMENTS */}
        {achievements.length > 0 && (
          <section aria-labelledby="cert-heading" className="space-y-4">
            <h2
              id="cert-heading"
              className="font-mono text-xs tracking-[0.14em] uppercase text-zinc-400 pb-3 border-b border-white/[0.08]"
            >
              CERTIFICATIONS &amp; ACHIEVEMENTS
            </h2>

            <div className="divide-y divide-white/[0.08]">
              {achievements.map((ach, idx) => (
                <div
                  key={ach.id || idx}
                  className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8"
                >
                  <div className="md:col-span-3 font-mono text-xs text-zinc-500 tabular-nums">
                    {ach.date}
                  </div>
                  <div className="md:col-span-9 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="display-title text-base sm:text-lg font-bold text-zinc-50">
                        {ach.title}
                      </h3>
                      {ach.credentialUrl && (
                        <a
                          href={ach.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#b4c6ff] hover:underline"
                        >
                          <span>Verify</span>
                          <ArrowUpRight size={12} />
                        </a>
                      )}
                    </div>
                    <p className="text-xs font-medium text-[#b4c6ff]">
                      {ach.issuer}
                      {ach.credentialId ? ` · ID: ${ach.credentialId}` : ""}
                    </p>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      {ach.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <CleanFooter profile={profile} siteConfig={siteConfig} />
    </div>
  );
}
