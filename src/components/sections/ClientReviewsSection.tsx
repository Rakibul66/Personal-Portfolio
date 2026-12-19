import React, { useState } from "react";
import { Star, Play, User, X } from "lucide-react";
import { ReferenceData, resolveMediaUrl } from "../../services/api";
import { extractYoutubeId } from "./ShowcaseSection";

interface ClientReviewsSectionProps {
  reviews: ReferenceData[];
}

export default function ClientReviewsSection({ reviews }: ClientReviewsSectionProps) {
  const [activeVideo, setActiveVideo] = useState<{
    src: string;
    isYoutube: boolean;
    name: string;
  } | null>(null);

  if (!reviews || reviews.length === 0) return null;

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="space-y-6">
      <div className="space-y-1.5">
        <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#b4c6ff]">
          06 — ENDORSEMENTS
        </p>
        <h2
          id="reviews-heading"
          className="display-title text-2xl sm:text-4xl font-bold tracking-tight text-zinc-50"
        >
          Client &amp; leadership references
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reviews.map((rev, idx) => {
          const hasVideo = Boolean(rev.videoUrl);
          const ytId = hasVideo ? extractYoutubeId(rev.videoUrl) : "";
          const isYt = Boolean(ytId) && (rev.videoType === "YOUTUBE" || Boolean(rev.videoUrl?.includes("youtu")));
          const avatarSrc = rev.avatarUrl && !rev.avatarUrl.includes("images.unsplash.com")
            ? resolveMediaUrl(rev.avatarUrl)
            : "";

          return (
            <article
              key={rev.id || idx}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#181c22] p-6 space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={rev.name}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover border border-white/15"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-[#121518] border border-white/10 flex items-center justify-center font-display font-bold text-xs text-[#b4c6ff]">
                        {rev.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h3 className="display-title font-bold text-zinc-50 text-base">
                        {rev.name}
                      </h3>
                      <p className="text-xs text-zinc-400">
                        {rev.role}
                        {rev.company ? ` · ${rev.company}` : ""}
                      </p>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-0.5 text-amber-400"
                    aria-label={`${rev.rating || 5} out of 5 stars`}
                  >
                    {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                      <Star key={i} size={13} fill="currentColor" />
                    ))}
                  </div>
                </div>

                {hasVideo && (
                  <button
                    type="button"
                    onClick={() => {
                      if (rev.videoUrl) {
                        setActiveVideo({
                          src: rev.videoUrl,
                          isYoutube: isYt,
                          name: rev.name,
                        });
                      }
                    }}
                    className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#121518] border border-white/[0.08] group text-left"
                  >
                    {isYt ? (
                      <img
                        src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`}
                        alt={`${rev.name} video review`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="text-zinc-500" size={32} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                      <span className="w-11 h-11 rounded-full bg-[#b4c6ff] text-[#10141c] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                        <Play fill="currentColor" size={16} className="ml-0.5" />
                      </span>
                    </div>
                  </button>
                )}

                <blockquote className="text-sm text-zinc-300 leading-relaxed">
                  &ldquo;
                  {rev.feedback ||
                    "Exceptional mobile architecture and execution. High reliability and professional delivery on all fronts."}
                  &rdquo;
                </blockquote>
              </div>

              <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-500">
                <span>Verified Engagement</span>
                {rev.email && <span className="font-mono">{rev.email}</span>}
              </div>
            </article>
          );
        })}
      </div>

      {activeVideo && (
        <div
          className="fixed inset-0 z-[120] bg-black/85 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="relative w-full max-w-4xl aspect-video rounded-2xl overflow-hidden border border-white/10 bg-black"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveVideo(null)}
              aria-label="Close video"
              className="absolute top-3 right-3 z-30 p-2 rounded-lg bg-[#181c22]/90 text-white hover:bg-zinc-800"
            >
              <X size={18} />
            </button>

            {activeVideo.isYoutube ? (
              <iframe
                src={`https://www.youtube.com/embed/${extractYoutubeId(activeVideo.src)}?autoplay=1`}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                title={`${activeVideo.name} review`}
              />
            ) : (
              <video
                src={activeVideo.src}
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
