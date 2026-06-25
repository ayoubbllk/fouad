"use client";

import KitsStoriesCarousel from "@/components/home/KitsStoriesCarousel";
import { useT } from "@/context/LocaleContext";

export default function HomeKitsSection() {
  const dict = useT();
  const { kits } = dict.home.sections;

  return (
    <section className="px-4 md:px-8 py-14 max-w-6xl mx-auto border-t border-line">
      <p className="tech-label text-accent mb-2">{kits.label}</p>
      <h2 className="font-display font-bold text-2xl md:text-3xl text-ink mb-6">
        {kits.title}
      </h2>
      <KitsStoriesCarousel />
    </section>
  );
}
