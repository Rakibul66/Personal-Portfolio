import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { ProfileData, SiteConfigData } from "../../services/api";

type HeaderProps = {
  brandName?: string;
  profile?: ProfileData | null;
  siteConfig?: SiteConfigData | null;
};

export default function Header({ brandName, profile, siteConfig }: HeaderProps) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: "Overview", path: "/" },
    { label: "Work", path: "/projects" },
    { label: "Writing", path: "/blog" },
    { label: "Resume", path: "/resume" },
    { label: "Achievements", path: "/achievements" },
  ];

  const fullName = profile?.name || brandName || "MD. Rakibul Hasan";
  const shortBrand = fullName.includes("Rakibul") ? "Rakibul" : fullName;
  const roleTag = siteConfig?.headerRoleTag || "mobile architect";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#121518]/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark + Mono Role Tag */}
        <Link
          to="/"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
        >
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-zinc-50">
            {shortBrand}
          </span>
          <span aria-hidden="true" className="text-zinc-600 font-mono text-xs">
            /
          </span>
          <span className="font-mono text-xs text-zinc-400">
            {roleTag}
          </span>
        </Link>

        {/* Zone 2 & 3: Inline Links + Contact Action */}
        <div className="hidden md:flex items-center gap-6 shrink-0">
          <nav aria-label="Primary" className="flex items-center gap-6">
            {navLinks.map((item) => {
              const isActive =
                item.path === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`text-sm transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? "text-zinc-50 font-semibold"
                      : "text-zinc-400 hover:text-zinc-100 font-medium"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link
            to="/contact"
            className="inline-flex items-center justify-center px-4 py-1.5 rounded-full text-sm font-semibold bg-[#b4c6ff] hover:bg-[#c8d6ff] text-[#10141c] transition-colors whitespace-nowrap shrink-0"
          >
            Contact
          </Link>
        </div>

        {/* Compact Mobile Menu Trigger */}
        <div className="md:hidden flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/10 text-zinc-200 hover:bg-white/5 transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Compact Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.08] bg-[#181c22] px-4 py-3 space-y-1">
          {[...navLinks, { label: "Contact", path: "/contact" }].map((item) => {
            const isActive =
              item.path === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/10 text-zinc-50 font-semibold"
                    : "text-zinc-300 hover:bg-white/5"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
