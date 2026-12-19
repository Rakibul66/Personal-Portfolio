import React from "react";

export function SectionSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181c22] overflow-hidden p-5 space-y-4"
        >
          <div className="aspect-[16/10] w-full rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
          <div className="h-5 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-3 w-full rounded bg-zinc-100 dark:bg-zinc-800/50" />
          <div className="h-3 w-4/5 rounded bg-zinc-100 dark:bg-zinc-800/50" />
        </div>
      ))}
    </div>
  );
}

export function GlobalSyncIndicator({ isSyncing: _isSyncing }: { isSyncing: boolean }) {
  return null;
}
