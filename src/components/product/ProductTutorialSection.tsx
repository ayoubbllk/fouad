"use client";

import { useT } from "@/context/LocaleContext";
import YoutubeEmbed from "@/components/ui/YoutubeEmbed";
import { parseYoutubeId } from "@/lib/youtube";
import { PlayCircle } from "lucide-react";

interface ProductTutorialSectionProps {
  tutorialYoutubeUrl?: string;
}

export default function ProductTutorialSection({
  tutorialYoutubeUrl,
}: ProductTutorialSectionProps) {
  const dict = useT();

  if (!tutorialYoutubeUrl?.trim()) return null;
  if (!parseYoutubeId(tutorialYoutubeUrl)) return null;

  return (
    <section className="px-4 md:px-0">
      <div className="mb-6">
        <p className="tech-label text-accent mb-2 flex items-center gap-2">
          <PlayCircle className="w-4 h-4" />
          {dict.productDetail.tutorialLabel}
        </p>
        <h2 className="font-display font-bold text-xl md:text-2xl text-ink">
          {dict.productDetail.tutorialTitle}
        </h2>
        <p className="text-sm font-sans text-muted mt-2">
          {dict.productDetail.tutorialDesc}
        </p>
      </div>
      <YoutubeEmbed
        url={tutorialYoutubeUrl}
        title={dict.productDetail.tutorialTitle}
      />
    </section>
  );
}
