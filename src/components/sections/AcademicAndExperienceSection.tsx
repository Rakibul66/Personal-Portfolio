import React, { useMemo, useState } from "react";
import { ExperienceData, SiteConfigData } from "../../services/api";

interface AcademicAndExperienceSectionProps {
  liveExperiences?: ExperienceData[];
  siteConfig?: SiteConfigData | null;
}

const MONTH_MAP: Record<string, number> = {
  jan: 0,
  feb: 1 / 12,
  mar: 2 / 12,
  apr: 3 / 12,
  may: 4 / 12,
  jun: 5 / 12,
  jul: 6 / 12,
  aug: 7 / 12,
  sep: 8 / 12,
  oct: 9 / 12,
  nov: 10 / 12,
  dec: 11 / 12,
};

function parsePeriodRange(period: string, currentYear: number): { start: number; end: number; isCurrent: boolean } {
  const clean = (period || "").trim();
  const isCurrent = /present|now|current/i.test(clean);
  const parts = clean.split(/[-–—to]+/i).map((p) => p.trim()).filter(Boolean);

  const parsePoint = (str: string, fallbackYear: number, isEnd = false): number => {
    if (/present|now|current/i.test(str)) return currentYear + 0.95;
    const yearMatch = str.match(/(19|20)\d{2}/);
    const year = yearMatch ? parseInt(yearMatch[0], 10) : fallbackYear;
    const monthMatch = str.toLowerCase().match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/);
    const monthOffset = monthMatch ? MONTH_MAP[monthMatch[1]] ?? 0 : isEnd ? 0.9 : 0.05;
    return year + monthOffset;
  };

  const start = parts[0] ? parsePoint(parts[0], currentYear - 2, false) : currentYear - 1;
  const end = parts[1]
    ? parsePoint(parts[1], currentYear, true)
    : isCurrent
    ? currentYear + 0.95
    : start + 0.9;

  return { start, end: Math.max(start + 0.45, end), isCurrent };
}

export default function AcademicAndExperienceSection({
  liveExperiences = [],
  siteConfig,
}: AcademicAndExperienceSectionProps) {
  const [selectedExp, setSelectedExp] = useState<ExperienceData | null>(null);
  const currentYear = Math.max(2026, new Date().getFullYear());

  const { minYear, maxYear, years, fullTimeRows, freelanceRows, educations } = useMemo(() => {
    const parsed = liveExperiences.map((exp) => ({
      exp,
      range: parsePeriodRange(exp.period, currentYear),
    }));

    const yearsFound = parsed.flatMap((p) => [Math.floor(p.range.start), Math.floor(p.range.end)]);
    const minY = yearsFound.length > 0 ? Math.min(...yearsFound) : 2018;
    const maxY = Math.max(currentYear, ...(yearsFound.length > 0 ? yearsFound : [currentYear]));
    const yearList: number[] = [];
    for (let y = minY; y <= maxY; y++) {
      yearList.push(y);
    }

    const fullTime = parsed.filter((p) => !p.exp.type || p.exp.type === "EXPERIENCE");
    const freelance = parsed.filter((p) => p.exp.type === "FREELANCE");
    const edus = parsed.filter((p) => p.exp.type === "EDUCATION");

    // Group rows by company for clean single-row tracks
    const groupByCompany = (items: typeof parsed) => {
      const map = new Map<string, typeof parsed>();
      items.forEach((item) => {
        const key = item.exp.company || "Independent";
        const arr = map.get(key) || [];
        arr.push(item);
        map.set(key, arr);
      });
      return Array.from(map.entries()).map(([company, entries]) => ({
        company,
        entries: entries.sort((a, b) => a.range.start - b.range.start),
        latestEnd: Math.max(...entries.map((e) => e.range.end)),
        hasCurrent: entries.some((e) => e.range.isCurrent),
      }));
    };

    const ftRows = groupByCompany(fullTime).sort((a, b) => {
      if (a.hasCurrent !== b.hasCurrent) return a.hasCurrent ? -1 : 1;
      return b.latestEnd - a.latestEnd;
    });

    const flRows = groupByCompany(freelance).sort((a, b) => b.latestEnd - a.latestEnd);

    return {
      minYear: minY,
      maxYear: maxY,
      years: yearList,
      fullTimeRows: ftRows,
      freelanceRows: flRows,
      educations: edus,
    };
  }, [liveExperiences, currentYear]);

  if (liveExperiences.length === 0) return null;

  const totalSpan = Math.max(1, maxYear - minYear + 1);
  const toPercent = (val: number) =>
    Math.min(100, Math.max(0, ((val - minYear) / totalSpan) * 100));

  const eyebrow = siteConfig?.careerEyebrow || "01 — CAREER ARC";
  const heading = siteConfig?.careerTitle || "From features to platform direction";

  return (
    <section id="experience" aria-labelledby="resume-heading" className="space-y-6">
      <div className="space-y-1.5">
        <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#b4c6ff]">
          {eyebrow}
        </p>
        <h2
          id="resume-heading"
          className="display-title text-2xl sm:text-4xl font-bold tracking-tight text-zinc-50"
        >
          {heading}
        </h2>
      </div>

      {/* Interactive Timeline Card */}
      <div className="rounded-2xl bg-[#181c22] border border-white/[0.08] p-5 sm:p-8 overflow-x-auto">
        <div className="min-w-[680px] space-y-4">
          {/* Year Header Row */}
          <div className="grid grid-cols-12 items-center pb-2">
            <div className="col-span-3" />
            <div className="col-span-9 relative h-6">
              {years.map((year, idx) => (
                <div
                  key={year}
                  style={{ left: `${(idx / totalSpan) * 100}%` }}
                  className="absolute top-0 bottom-0 border-l border-white/[0.08] pl-2 font-mono text-xs text-zinc-500 tabular-nums"
                >
                  {year}
                </div>
              ))}
            </div>
          </div>

          {/* Full-Time Company Tracks */}
          {fullTimeRows.map((row) => (
            <div key={`ft-${row.company}`} className="grid grid-cols-12 items-center min-h-[42px]">
              <div className="col-span-3 pr-4 text-sm font-semibold text-zinc-100 truncate">
                {row.company}
              </div>
              <div className="col-span-9 relative h-9">
                {row.entries.map(({ exp, range }, idx) => {
                  const left = toPercent(range.start);
                  const right = toPercent(range.end);
                  const width = Math.max(10, right - left);
                  const isCurrentBar = range.isCurrent;
                  const isSelected = selectedExp?.id === exp.id && selectedExp?.role === exp.role;

                  return (
                    <button
                      key={exp.id || `${row.company}-${idx}`}
                      type="button"
                      onClick={() => setSelectedExp(isSelected ? null : exp)}
                      style={{ left: `${left}%`, width: `${width}%` }}
                      title={`${exp.role} · ${exp.company} (${exp.period})`}
                      className={`absolute top-0 bottom-0 rounded-lg px-3 flex items-center text-left text-xs font-semibold truncate transition-all ${
                        isCurrentBar
                          ? "bg-[#b4c6ff] text-[#10141c] hover:bg-[#c8d6ff]"
                          : "bg-[#4f5878]/55 text-zinc-100 border border-white/10 hover:bg-[#5c668a]/70"
                      } ${isSelected ? "ring-2 ring-white/70" : ""}`}
                    >
                      <span className="truncate">{exp.role}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Freelance / Consulting Dashed Tracks */}
          {freelanceRows.map((row) => (
            <div key={`fl-${row.company}`} className="grid grid-cols-12 items-center min-h-[42px]">
              <div className="col-span-3 pr-4 text-sm font-medium text-zinc-200 truncate">
                {row.company}
              </div>
              <div className="col-span-9 relative h-9">
                {row.entries.map(({ exp, range }, idx) => {
                  const left = toPercent(range.start);
                  const right = toPercent(range.end);
                  const width = Math.max(12, right - left);
                  const isSelected = selectedExp?.id === exp.id && selectedExp?.role === exp.role;

                  return (
                    <button
                      key={exp.id || `fl-${row.company}-${idx}`}
                      type="button"
                      onClick={() => setSelectedExp(isSelected ? null : exp)}
                      style={{ left: `${left}%`, width: `${width}%` }}
                      title={`${exp.role} · ${exp.company} (${exp.period})`}
                      className={`absolute top-0 bottom-0 rounded-lg px-3 flex items-center text-left text-xs font-medium text-zinc-300 border border-dashed border-zinc-600 hover:border-zinc-400 hover:text-zinc-100 truncate transition-colors ${
                        isSelected ? "ring-2 ring-[#b4c6ff]" : ""
                      }`}
                    >
                      <span className="truncate">
                        {exp.role} · {exp.details?.[0] || "Consulting"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Education Track */}
          {educations.length > 0 && (
            <div className="grid grid-cols-12 items-center pt-2 min-h-[60px]">
              <div className="col-span-3 pr-4 text-sm font-medium text-zinc-400">
                Education
              </div>
              <div className="col-span-9 relative min-h-[54px]">
                {educations.map(({ exp, range }, idx) => {
                  const left = toPercent(range.start);
                  const right = toPercent(range.end);
                  const width = Math.max(18, Math.min(48, right - left));
                  const isSelected = selectedExp?.id === exp.id && selectedExp?.role === exp.role;

                  return (
                    <button
                      key={exp.id || `edu-${idx}`}
                      type="button"
                      onClick={() => setSelectedExp(isSelected ? null : exp)}
                      style={{ left: `${Math.min(82, left)}%`, width: `${width}%` }}
                      title={`${exp.role} · ${exp.company} (${exp.period})`}
                      className={`absolute top-0 rounded-xl border border-white/15 bg-[#13161b]/70 px-3 py-2 text-left hover:border-white/30 transition-colors ${
                        isSelected ? "ring-2 ring-[#b4c6ff]" : ""
                      }`}
                    >
                      <div className="text-xs font-medium text-zinc-200 truncate">
                        {exp.role}
                      </div>
                      <div className="text-[11px] text-zinc-500 truncate">
                        {exp.company}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Scope Footer Row */}
          <div className="grid grid-cols-12 items-start pt-4 border-t border-white/[0.08]">
            <div className="col-span-3 pr-4 pt-1 text-sm font-medium text-zinc-400">
              Scope
            </div>
            <div className="col-span-9 grid grid-cols-4 gap-3 text-xs">
              <div className="pt-1 text-zinc-400">
                Features &amp; modules
              </div>
              <div className="pt-1 text-zinc-400">
                Whole products
              </div>
              <div className="pt-1 text-zinc-400">
                Systems + stakeholders
              </div>
              <div className="pt-1 border-t-2 border-[#b4c6ff] -mt-[17px] pt-[19px] font-semibold text-zinc-100">
                Platform direction + team
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Selected Role Details (when user/interviewer clicks any bar) */}
      {selectedExp && (
        <div className="rounded-2xl bg-[#181c22] border border-[#b4c6ff]/30 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#b4c6ff]">
              <span>{selectedExp.period}</span>
              {selectedExp.location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-zinc-400">{selectedExp.location}</span>
                </>
              )}
            </div>
            <h3 className="font-display text-lg font-bold text-zinc-50">
              {selectedExp.role} — <span className="text-zinc-300 font-medium">{selectedExp.company}</span>
            </h3>
            {selectedExp.details && selectedExp.details.length > 0 && (
              <ul className="space-y-1 pt-1 text-sm text-zinc-400">
                {selectedExp.details.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSelectedExp(null)}
            className="text-xs font-mono text-zinc-400 hover:text-zinc-100 self-start shrink-0"
          >
            Close
          </button>
        </div>
      )}
    </section>
  );
}
