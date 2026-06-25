"use client";

import { useEffect, useState } from "react";
import { LocalizedLink, useLocale, useT } from "@/context/LocaleContext";
import { getHomeCategoryIcon } from "@/data/home-icons";
import Image from "next/image";

interface HomeCategoryItem {
  id: string;
  label: string;
  sub: string;
  href: string;
  image: string;
  icon: string;
}

export default function HomeCategoriesSection() {
  const dict = useT();
  const { locale } = useLocale();
  const [categories, setCategories] = useState<HomeCategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/home-categories?locale=${locale}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setCategories(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [locale]);

  if (loading) {
    return (
      <section className="px-4 md:px-8 py-14 max-w-6xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-4 w-24 bg-line rounded" />
          <div className="h-8 w-64 bg-line rounded" />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 mt-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-40 md:h-52 bg-line rounded-2xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (categories.length === 0) return null;

  return (
    <section className="px-4 md:px-8 py-14 max-w-6xl mx-auto">
      <p className="tech-label text-accent mb-2">
        {dict.home.sections.categories.label}
      </p>
      <h2 className="font-display font-bold text-2xl md:text-3xl text-ink mb-2">
        {dict.home.sections.categories.title}
      </h2>
      <p className="text-sm font-sans text-muted mb-8">
        {dict.home.sections.categories.description}
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
        {categories.map((cat) => {
          const Icon = getHomeCategoryIcon(cat.icon);

          return (
            <LocalizedLink
              key={cat.id}
              href={cat.href}
              className="group relative overflow-hidden rounded-2xl border border-line btn-press hover:border-accent hover:shadow-glow-blue transition-all duration-300 min-h-[148px] md:min-h-[200px]"
            >
              <Image
                src={cat.image}
                alt={cat.label}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-700"
                sizes="(max-width: 768px) 50vw, 33vw"
                unoptimized={cat.image.startsWith("/uploads/")}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/35 to-ink/10 group-hover:from-accent/90 group-hover:via-accent/40 transition-all duration-500" />
              <div className="relative z-10 flex flex-col justify-end h-full min-h-[148px] md:min-h-[200px] p-4 md:p-5">
                <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center mb-3 group-hover:bg-white group-hover:border-white transition-all duration-300">
                  <Icon className="w-4 h-4 md:w-5 md:h-5 text-white group-hover:text-accent transition-colors duration-300" />
                </div>
                <span className="font-display font-semibold text-sm md:text-base text-white block leading-tight">
                  {cat.label}
                </span>
                <span className="tech-label text-white/75 mt-1 block">
                  {cat.sub}
                </span>
              </div>
            </LocalizedLink>
          );
        })}
      </div>
    </section>
  );
}
