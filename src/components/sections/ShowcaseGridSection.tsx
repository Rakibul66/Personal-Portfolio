import React, { useState } from "react";
import { Play, X } from "lucide-react";
import { ShowcaseVideoData, DEFAULT_PROJECT_THUMBNAIL } from "../../services/api";
import { extractYoutubeId } from "./ShowcaseSection";

interface ShowcaseGridSectionProps {
  videos: ShowcaseVideoData[];
}

export default function ShowcaseGridSection({ videos }: ShowcaseGridSectionProps) {
  const [activeMedia, setActiveMedia] = useState<{
    src: string;
    isYoutube: boolean;
    title: string;
  } | null>(null);

  if (!videos || videos.length === 0) return null;

  return (
    <section id="showcase-grid" aria-labelledby="demos-heading" className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
            Product Screencasts
          </p>
          <h2
            id="demos-heading"
            className="display-title text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mt-1"
          >
            Interactive App Walkthroughs
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
          Live product demonstrations and mobile UI captures
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.slice(0, 6).map((item, idx) => {
          const ytId = extractYoutubeId(item.youtubeUrl);
          const thumb =
            item.thumbnail ||
            (ytId
              ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
              : DEFAULT_PROJECT_THUMBNAIL);

          return (
            <button
              key={item.id || idx}
              type="button"
              onClick={() => {
                if (item.videoFile) {
                  setActiveMedia({
                    src: item.videoFile,
                    isYoutube: false,
                    title: item.title,
                  });
                } else if (ytId) {
                  setActiveMedia({
                    src: ytId,
                    isYoutube: true,
                    title: item.title,
                  });
                }
              }}
              className="group text-left rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181c22] overflow-hidden transition-colors hover:border-zinc-300 dark:hover:border-zinc-700 flex flex-col justify-between"
            >
              <div className="w-full">
                <div className="relative aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
                  <img
                    src={thumb}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    onError={(e) => {
                      const img = e.target as HTMLImageElement;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = "1";
                        img.src = DEFAULT_PROJECT_THUMBNAIL;
                      }
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/15 to-transparent flex items-center justify-center">
                    <span className="w-11 h-11 rounded-full bg-white/95 text-zinc-900 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                      <Play fill="currentColor" size={16} className="ml-0.5" />
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-1.5">
                  {item.category && (
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      {item.category}
                    </div>
                  )}
                  <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="w-full px-5 py-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400">
                <span>Watch Demo</span>
                <Play size={12} fill="currentColor" />
              </div>
            </button>
          );
        })}
      </div>

      {activeMedia && (
        <div
          className="fixed inset-0 z-[120] bg-black/85 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setActiveMedia(null)}
        >
          <div
            className="relative w-full max-w-4xl aspect-video rounded-xl overflow-hidden border border-zinc-800 bg-black"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveMedia(null)}
              aria-label="Close video player"
              className="absolute top-3 right-3 z-20 p-2 rounded-lg bg-zinc-900/90 text-white hover:bg-zinc-800"
            >
              <X size={18} />
            </button>

            {activeMedia.isYoutube ? (
              <iframe
                src={`https://www.youtube.com/embed/${activeMedia.src}?autoplay=1&rel=0&modestbranding=1`}
                title={activeMedia.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                src={activeMedia.src}
                controls
                autoPlay
                className="w-full h-full object-contain"
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
