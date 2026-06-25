"use client";

import { getYoutubeEmbedUrl } from "@/lib/youtube";

interface YoutubeEmbedProps {
  url: string;
  title?: string;
  className?: string;
}

export default function YoutubeEmbed({
  url,
  title = "Vidéo YouTube",
  className = "",
}: YoutubeEmbedProps) {
  const embedUrl = getYoutubeEmbedUrl(url);
  if (!embedUrl) return null;

  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden border border-line bg-black aspect-video ${className}`}
    >
      <iframe
        src={embedUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="absolute inset-0 w-full h-full"
      />
    </div>
  );
}
