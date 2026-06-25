"use client";

import { useT } from "@/context/LocaleContext";
import { isYoutubeUrl } from "@/lib/youtube";
import YoutubeEmbed from "@/components/ui/YoutubeEmbed";
import { Film } from "lucide-react";

interface ProductVideosSectionProps {
  videos?: string[];
}

export default function ProductVideosSection({
  videos = [],
}: ProductVideosSectionProps) {
  const dict = useT();
  const validVideos = videos.filter((v) => v?.trim());

  if (validVideos.length === 0) return null;

  return (
    <section className="px-4 md:px-0">
      <div className="mb-6">
        <p className="tech-label text-accent mb-2 flex items-center gap-2">
          <Film className="w-4 h-4" />
          {dict.productDetail.videosLabel}
        </p>
        <h2 className="font-display font-bold text-xl md:text-2xl text-ink">
          {dict.productDetail.videosTitle}
        </h2>
      </div>
      <div className="space-y-6">
        {validVideos.map((url, i) =>
          isYoutubeUrl(url) ? (
            <YoutubeEmbed
              key={i}
              url={url}
              title={`${dict.productDetail.videosTitle} ${i + 1}`}
            />
          ) : (
            <div
              key={i}
              className="relative w-full rounded-2xl overflow-hidden border border-line bg-black aspect-video"
            >
              <video
                src={url}
                controls
                playsInline
                className="w-full h-full object-contain"
                preload="metadata"
              />
            </div>
          )
        )}
      </div>
    </section>
  );
}
