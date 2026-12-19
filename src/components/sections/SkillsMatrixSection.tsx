import React, { useEffect, useState } from "react";
import { apiService, SkillGroupData } from "../../services/api";

interface SkillsMatrixSectionProps {
  skillGroups?: SkillGroupData[];
}

export default function SkillsMatrixSection({
  skillGroups: propGroups,
}: SkillsMatrixSectionProps) {
  const [skillGroups, setSkillGroups] = useState<SkillGroupData[]>(
    () => propGroups || apiService.getInitialSkillGroups()
  );

  useEffect(() => {
    if (propGroups) {
      setSkillGroups(propGroups);
      return;
    }
    const sync = () => {
      apiService.getSkillGroups().then((data) => {
        if (data) setSkillGroups(data);
      });
    };
    sync();
    window.addEventListener("portfolio:updated", sync);
    return () => window.removeEventListener("portfolio:updated", sync);
  }, [propGroups]);

  if (!skillGroups || skillGroups.length === 0) return null;

  return (
    <section id="skills" aria-labelledby="skills-heading" className="space-y-6">
      <div className="space-y-1.5">
        <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#b4c6ff]">
          02 — TECHNICAL STACK
        </p>
        <h2
          id="skills-heading"
          className="display-title text-2xl sm:text-3xl font-bold tracking-tight text-zinc-50"
        >
          Platforms, architecture &amp; delivery
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {skillGroups.map((group, idx) => (
          <div
            key={group.id || group.title}
            className="rounded-2xl border border-white/[0.08] bg-[#181c22] p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-1.5">
              <span className="font-mono text-xs text-zinc-500 tabular-nums">
                0{idx + 1}.
              </span>
              <h3 className="font-display text-lg font-bold text-zinc-50">
                {group.title}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400">
                {group.description}
              </p>
            </div>

            <ul className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="py-2.5 text-sm font-medium text-zinc-200 flex items-center justify-between"
                >
                  <span>{item}</span>
                  <span className="font-mono text-[11px] text-zinc-500">
                    Production
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
