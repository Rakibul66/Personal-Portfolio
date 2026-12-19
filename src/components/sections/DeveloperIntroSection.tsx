import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import { ShowcaseVideoData } from "../../services/api";
import { extractYoutubeId } from "./ShowcaseSection";

import "swiper/css";
import "swiper/css/pagination";

interface DeveloperIntroSectionProps {
  videos: ShowcaseVideoData[];
}

export default function DeveloperIntroSection({ videos }: DeveloperIntroSectionProps) {
  if (!videos || videos.length === 0) return null;

  if (videos.length === 1) {
    const video = videos[0];
    const videoSrc = video.youtubeUrl || video.videoFile;
    if (!videoSrc) return null;
    const ytId = extractYoutubeId(videoSrc);

    return (
      <section id="developer-intro" aria-labelledby="intro-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              Engineering Walkthrough
            </p>
            <h2
              id="intro-heading"
              className="display-title text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mt-1"
            >
              {video.title || "Developer Introduction & Architecture Overview"}
            </h2>
            {video.description && (
              <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl mt-1">
                {video.description}
              </p>
            )}
          </div>
          {video.category && (
            <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 whitespace-nowrap shrink-0">
              {video.category}
            </span>
          )}
        </div>

        <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-950">
          {ytId ? (
            <iframe
              src={`https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1`}
              title={video.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              src={videoSrc}
              controls
              className="w-full h-full object-contain"
              poster={video.thumbnail}
            />
          )}
        </div>
      </section>
    );
  }

  return (
    <section id="developer-intro" aria-labelledby="intro-heading" className="space-y-6">
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
          Engineering Walkthroughs
        </p>
        <h2
          id="intro-heading"
          className="display-title text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mt-1"
        >
          Developer Speech &amp; Video Introductions
        </h2>
      </div>

      <Swiper
        modules={[Pagination]}
        pagination={{ clickable: true, dynamicBullets: true }}
        spaceBetween={24}
        slidesPerView={1}
        className="pb-10"
      >
        {videos.map((video, idx) => {
          const videoSrc = video.youtubeUrl || video.videoFile;
          if (!videoSrc) return null;
          const ytId = extractYoutubeId(videoSrc);

          return (
            <SwiperSlide key={video.id || idx}>
              <div className="space-y-3">
                <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-950">
                  {ytId ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1`}
                      title={video.title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={videoSrc}
                      controls
                      className="w-full h-full object-contain"
                      poster={video.thumbnail}
                    />
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <div>
                    <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
                      {video.title}
                    </h3>
                    {video.description && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {video.description}
                      </p>
                    )}
                  </div>
                  {video.category && (
                    <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                      {video.category}
                    </span>
                  )}
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </section>
  );
}
