import React, { useState, useEffect } from "react";
import { Mail, MapPin, Linkedin } from "lucide-react";
import Header from "../components/sections/Header";
import CleanFooter from "../components/sections/CleanFooter";
import ContactForm from "../components/sections/ContactForm";
import { apiService, ProfileData, SiteConfigData } from "../services/api";

export default function ContactPage() {
  const [profile, setProfile] = useState<ProfileData>(() => apiService.getInitialProfile());
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(() => apiService.getInitialSiteConfig());

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const load = () => {
      apiService.getProfile().then((data) => {
        if (data) setProfile(data);
      });
      apiService.getSiteConfig().then((cfg) => {
        if (cfg) setSiteConfig(cfg);
      });
    };
    load();
    window.addEventListener("portfolio:updated", load);
    return () => window.removeEventListener("portfolio:updated", load);
  }, []);

  const email = profile?.email || "contact@rakibulhr.dev";
  const location = profile?.location || "Dhaka, Bangladesh";

  return (
    <div className="min-h-screen bg-[#121518] text-zinc-100 font-sans">
      <Header brandName={profile?.name} profile={profile} siteConfig={siteConfig} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-20 space-y-12">
        <div className="space-y-3 pb-6 border-b border-white/[0.08]">
          <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#b4c6ff]">
            Direct Contact
          </p>
          <h1 className="display-title text-3xl sm:text-5xl font-bold tracking-tight text-zinc-50">
            Let&apos;s discuss architecture, mobile teams &amp; delivery
          </h1>
          <p className="text-base text-zinc-400 max-w-2xl">
            Open to senior mobile engineering roles, Flutter system architecture leadership, and technical advisory.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <a
              href={`mailto:${email}`}
              className="block p-5 rounded-2xl border border-white/[0.08] bg-[#181c22] hover:border-white/20 transition-colors space-y-1.5"
            >
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                <Mail size={14} className="text-[#b4c6ff]" />
                <span>Direct Email</span>
              </div>
              <div className="font-mono text-sm font-semibold text-zinc-100">
                {email}
              </div>
            </a>

            <a
              href={profile?.linkedinUrl || "https://www.linkedin.com/in/rakibul001/"}
              target="_blank"
              rel="noreferrer"
              className="block p-5 rounded-2xl border border-white/[0.08] bg-[#181c22] hover:border-white/20 transition-colors space-y-1.5"
            >
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                <Linkedin size={14} className="text-[#b4c6ff]" />
                <span>LinkedIn</span>
              </div>
              <div className="text-sm font-semibold text-zinc-100">
                View Professional Profile
              </div>
            </a>

            <div className="p-5 rounded-2xl border border-white/[0.08] bg-[#181c22] space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                <MapPin size={14} className="text-[#b4c6ff]" />
                <span>Location &amp; Availability</span>
              </div>
              <div className="text-sm font-semibold text-zinc-100">
                {location}
              </div>
              <p className="text-xs text-zinc-400">
                Remote &amp; international timezone overlap available
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#181c22] p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="display-title text-xl font-bold text-zinc-50">
                Send a Message
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Typical response time is within 24 hours.
              </p>
            </div>
            <ContactForm />
          </div>
        </div>
      </main>

      <CleanFooter profile={profile} siteConfig={siteConfig} />
    </div>
  );
}
