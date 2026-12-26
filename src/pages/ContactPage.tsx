import React, { useState, useEffect, useMemo } from "react";
import { Mail, Phone, Linkedin, Github, Check, Copy, ArrowUpRight } from "lucide-react";
import Header from "../components/sections/Header";
import CleanFooter from "../components/sections/CleanFooter";
import portraitImg from "../assets/images/rakibul_portrait_1797314006535.jpg";
import { apiService, ProfileData, SiteConfigData, resolveMediaUrl } from "../services/api";

type ContactItem = {
  id: "whatsapp" | "phone" | "email" | "linkedin" | "github" | "codecanyon";
  label: string;
  value: string;
  copyValue: string;
  href: string;
  external: boolean;
  accent: string;
  glow: string;
  icon: React.ReactNode;
};

function WhatsAppIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.17-.48-.29Z" />
    </svg>
  );
}

function CodeCanyonIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.92 2.47c-.66-.34-2.58-.48-4.7.17-3.44 1.05-7.43 4.28-9.23 9.07-.12.31-.54.34-.7.05-.65-1.21-1.04-2.66-.95-4.38.03-.52-.63-.77-.95-.36C1.15 8.6.5 10.67.5 12.88.5 18.69 5.21 23.4 11.02 23.4c5.97 0 10.89-4.79 10.97-10.75.05-3.93-.75-8.98-3.07-10.18Z" />
    </svg>
  );
}

function normalizeHandle(url: string): string {
  try {
    const cleaned = url.replace(/\/+$/, "");
    const parts = cleaned.split("/").filter(Boolean);
    return parts[parts.length - 1] || url;
  } catch {
    return url;
  }
}

export default function ContactPage() {
  const [profile, setProfile] = useState<ProfileData>(() => apiService.getInitialProfile());
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(() => apiService.getInitialSiteConfig());
  const [activeId, setActiveId] = useState<ContactItem["id"] | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  const avatarSrc = resolveMediaUrl(profile?.avatarUrl, portraitImg);

  const items: ContactItem[] = useMemo(() => {
    const rawWhatsapp = (profile?.whatsapp || "").trim();
    const waDigits = rawWhatsapp.replace(/[^\d]/g, "");
    const rawPhone = (profile?.phone || "").trim();
    const telValue = rawPhone.replace(/[^\d+]/g, "");
    const rawEmail = (profile?.email || "").trim();
    const rawLinkedin = (profile?.linkedinUrl || "").trim();
    const rawGithub = (profile?.githubUrl || "").trim();
    const rawCodecanyon = (profile?.codecanyonUrl || "").trim();

    const list: ContactItem[] = [
      {
        id: "whatsapp",
        label: "WhatsApp",
        value: rawWhatsapp || "Not set",
        copyValue: rawWhatsapp,
        href: waDigits ? `https://wa.me/${waDigits}` : "",
        external: true,
        accent: "#25D366",
        glow: "rgba(37, 211, 102, 0.35)",
        icon: <WhatsAppIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
      },
      {
        id: "phone",
        label: "Phone",
        value: rawPhone || "Not set",
        copyValue: rawPhone,
        href: telValue ? `tel:${telValue}` : "",
        external: false,
        accent: "#38bdf8",
        glow: "rgba(56, 189, 248, 0.35)",
        icon: <Phone className="w-5 h-5 sm:w-6 sm:h-6" />,
      },
      {
        id: "email",
        label: "Email",
        value: rawEmail || "Not set",
        copyValue: rawEmail,
        href: rawEmail ? `mailto:${rawEmail}` : "",
        external: false,
        accent: "#b4c6ff",
        glow: "rgba(180, 198, 255, 0.4)",
        icon: <Mail className="w-5 h-5 sm:w-6 sm:h-6" />,
      },
      {
        id: "linkedin",
        label: "LinkedIn",
        value: rawLinkedin ? normalizeHandle(rawLinkedin) : "Not set",
        copyValue: rawLinkedin,
        href: rawLinkedin,
        external: true,
        accent: "#60a5fa",
        glow: "rgba(96, 165, 250, 0.38)",
        icon: <Linkedin className="w-5 h-5 sm:w-6 sm:h-6" />,
      },
      {
        id: "github",
        label: "GitHub",
        value: rawGithub ? normalizeHandle(rawGithub) : "Not set",
        copyValue: rawGithub,
        href: rawGithub,
        external: true,
        accent: "#f4f4f5",
        glow: "rgba(244, 244, 245, 0.28)",
        icon: <Github className="w-5 h-5 sm:w-6 sm:h-6" />,
      },
      {
        id: "codecanyon",
        label: "CodeCanyon",
        value: rawCodecanyon ? normalizeHandle(rawCodecanyon.replace(/\/portfolio$/i, "")) : "Not set",
        copyValue: rawCodecanyon,
        href: rawCodecanyon,
        external: true,
        accent: "#82b541",
        glow: "rgba(130, 181, 65, 0.35)",
        icon: <CodeCanyonIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
      },
    ];

    return list;
  }, [profile]);

  const activeItem = items.find((i) => i.id === activeId) || null;

  const handleCopy = async (item: ContactItem) => {
    if (!item.copyValue) return;
    try {
      await navigator.clipboard.writeText(item.copyValue);
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 1800);
    } catch {}
  };

  return (
    <div className="min-h-screen bg-[#121518] text-zinc-100 font-sans flex flex-col">
      <Header brandName={profile?.name} profile={profile} siteConfig={siteConfig} />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12 sm:py-16 overflow-hidden">
        {/* Interactive Orbital Contact Wheel */}
        <div
          className={`contact-orbit-wheel relative w-[300px] h-[300px] sm:w-[440px] sm:h-[440px] md:w-[490px] md:h-[490px] flex items-center justify-center select-none ${
            isPaused ? "is-paused" : ""
          }`}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            setIsPaused(false);
            setActiveId(null);
          }}
        >
          {/* Ambient center glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-10 rounded-full blur-3xl transition-all duration-500"
            style={{
              background: activeItem
                ? `radial-gradient(circle, ${activeItem.glow} 0%, transparent 68%)`
                : "radial-gradient(circle, rgba(180, 198, 255, 0.16) 0%, transparent 68%)",
            }}
          />

          {/* Outer subtle decorative dashed ring */}
          <div
            aria-hidden="true"
            className="contact-orbit-ring-reverse pointer-events-none absolute inset-0 rounded-full border border-dashed border-white/[0.07]"
          />

          {/* Primary orbital track ring aligned to the 6 icon centers */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full border transition-colors duration-300"
            style={{
              width: "calc(var(--orbit-radius) * 2)",
              height: "calc(var(--orbit-radius) * 2)",
              borderColor: activeItem ? `${activeItem.accent}55` : "rgba(180, 198, 255, 0.2)",
            }}
          />

          {/* Inner subtle ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[165px] h-[165px] sm:w-[235px] sm:h-[235px] md:w-[260px] md:h-[260px] rounded-full border border-white/[0.06]"
          />

          {/* Center Profile Image with Animated Accent Ring */}
          <div className="relative z-10 w-[124px] h-[124px] sm:w-[176px] sm:h-[176px] md:w-[196px] md:h-[196px] rounded-full p-[3px] shadow-2xl">
            <div
              aria-hidden="true"
              className="contact-avatar-ring absolute inset-0 rounded-full opacity-80"
              style={{
                background: activeItem
                  ? `conic-gradient(from 0deg, ${activeItem.accent}, transparent 45%, ${activeItem.accent}55 70%, transparent 100%)`
                  : "conic-gradient(from 0deg, #b4c6ff, transparent 45%, #38bdf866 75%, transparent 100%)",
              }}
            />
            <div className="relative w-full h-full rounded-full overflow-hidden bg-[#181c22] border-4 border-[#121518]">
              <img
                src={avatarSrc}
                alt={profile?.name || "Profile"}
                className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-105"
              />
            </div>
          </div>

          {/* Rotating Orbit Ring carrying 6 upright animated circular contact icons */}
          <div className="contact-orbit-ring pointer-events-none absolute inset-0">
            {items.map((item, idx) => {
              const angle = idx * (360 / items.length) - 90;
              const isActive = activeId === item.id;
              const isConfigured = Boolean(item.href);

              return (
                <div
                  key={item.id}
                  className="pointer-events-none absolute left-1/2 top-1/2 -ml-7 -mt-7 sm:-ml-8 sm:-mt-8 w-14 h-14 sm:w-16 sm:h-16"
                  style={{
                    transform: `rotate(${angle}deg) translateX(var(--orbit-radius)) rotate(${-angle}deg)`,
                  }}
                >
                  <div className="contact-orbit-node-upright w-full h-full">
                    {isConfigured ? (
                      <a
                        href={item.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noopener noreferrer" : undefined}
                        aria-label={`${item.label}: ${item.value}`}
                        onMouseEnter={() => {
                          setActiveId(item.id);
                          setIsPaused(true);
                        }}
                        onFocus={() => {
                          setActiveId(item.id);
                          setIsPaused(true);
                        }}
                        onBlur={() => {
                          setIsPaused(false);
                        }}
                        className="pointer-events-auto group flex w-full h-full items-center justify-center rounded-full border bg-[#181c22]/95 backdrop-blur-md shadow-lg transition-all duration-300"
                        style={{
                          borderColor: isActive ? item.accent : "rgba(255, 255, 255, 0.14)",
                          color: isActive ? item.accent : "#e4e4e7",
                          transform: isActive ? "scale(1.16)" : "scale(1)",
                          boxShadow: isActive
                            ? `0 0 28px ${item.glow}, 0 8px 24px rgba(0,0,0,0.45)`
                            : "0 8px 20px rgba(0,0,0,0.35)",
                        }}
                      >
                        {item.icon}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveId(item.id);
                          setIsPaused(true);
                        }}
                        onMouseEnter={() => {
                          setActiveId(item.id);
                          setIsPaused(true);
                        }}
                        aria-label={`${item.label}: not configured`}
                        className="pointer-events-auto flex w-full h-full items-center justify-center rounded-full border border-white/10 bg-[#181c22]/70 text-zinc-500 backdrop-blur-md transition-all duration-300"
                      >
                        {item.icon}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Minimal Active Contact Readout below the wheel */}
        <div className="mt-8 sm:mt-10 min-h-[60px] flex items-center justify-center">
          {activeItem ? (
            <div
              className="flex flex-wrap items-center justify-center gap-3 px-5 py-2.5 rounded-full border bg-[#181c22]/90 backdrop-blur-md shadow-lg transition-all duration-300"
              style={{ borderColor: `${activeItem.accent}55` }}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => {
                setIsPaused(false);
                setActiveId(null);
              }}
            >
              <span className="flex items-center" style={{ color: activeItem.accent }}>
                {activeItem.icon}
              </span>
              <span className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                {activeItem.label}
              </span>
              <span className="text-sm font-semibold text-zinc-100 max-w-[200px] sm:max-w-[280px] truncate">
                {activeItem.value}
              </span>
              {activeItem.copyValue && (
                <button
                  type="button"
                  onClick={() => handleCopy(activeItem)}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full border border-white/10 text-zinc-300 hover:text-zinc-50 hover:border-white/25 transition-colors"
                  aria-label={`Copy ${activeItem.label}`}
                >
                  {copiedId === activeItem.id ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                </button>
              )}
              {activeItem.href && (
                <a
                  href={activeItem.href}
                  target={activeItem.external ? "_blank" : undefined}
                  rel={activeItem.external ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full text-[#10141c] transition-transform hover:scale-105"
                  style={{ backgroundColor: activeItem.accent }}
                  aria-label={`Open ${activeItem.label}`}
                >
                  <ArrowUpRight size={14} />
                </a>
              )}
            </div>
          ) : (
            <div className="text-center space-y-1">
              <p className="display-title text-lg sm:text-xl font-bold text-zinc-100 tracking-tight">
                {profile?.name || "MD. Rakibul Hasan"}
              </p>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                Hover or tap a circle to connect
              </p>
            </div>
          )}
        </div>
      </main>

      <CleanFooter profile={profile} siteConfig={siteConfig} hideCtaBanner />
    </div>
  );
}
