"use client";

import { cn } from "@/lib/utils";
import { Moon, Sun } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export default function ProductGallery({
  images,
  productName,
}: ProductGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [nightMode, setNightMode] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    setCurrentIndex(Math.round(scrollLeft / clientWidth));
  };

  const scrollTo = (index: number) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTo({
      left: index * scrollRef.current.clientWidth,
      behavior: "smooth",
    });
    setCurrentIndex(index);
  };

  const nightOverlay = nightMode && (
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute top-1/4 left-1/4 w-2 h-2 rounded-full bg-accent shadow-lift animate-pulse" />
      <div className="absolute top-1/2 right-1/3 w-1.5 h-1.5 rounded-full bg-success shadow-lift animate-pulse delay-300" />
      <div className="absolute bottom-1/3 left-1/2 w-1 h-1 rounded-full bg-accent shadow-lift animate-pulse delay-500" />
    </div>
  );

  return (
    <>
      {/* ── Mobile : carrousel plein écran ── */}
      <div className="relative md:hidden">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x-mandatory scrollbar-hide"
          style={{ height: "min(65vh, 480px)" }}
        >
          {images.map((img, i) => (
            <div
              key={i}
              className={cn(
                "relative shrink-0 w-full snap-center",
                nightMode && "night-mode-led"
              )}
              style={{ height: "min(65vh, 480px)" }}
            >
              <Image
                src={img}
                alt={`${productName} - image ${i + 1}`}
                fill
                className={cn(
                  "object-cover transition-all duration-500",
                  nightMode && "night-mode-filter"
                )}
                priority={i === 0}
                sizes="100vw"
              />
              {nightOverlay}
            </div>
          ))}
        </div>

        {images.length > 1 && (
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => scrollTo(i)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center btn-press"
                aria-label={`Image ${i + 1}`}
              >
                <span
                  className={cn(
                    "block rounded-full transition-all",
                    i === currentIndex
                      ? "w-2.5 h-2.5 bg-accent"
                      : "w-1.5 h-1.5 bg-muted/50"
                  )}
                />
              </button>
            ))}
          </div>
        )}

        <NightModeToggle nightMode={nightMode} onToggle={() => setNightMode(!nightMode)} />
      </div>

      {/* ── Desktop : vignettes + image principale ── */}
      <div className="hidden md:flex gap-4 lg:gap-5">
        {images.length > 1 && (
          <div className="flex flex-col gap-2 w-[72px] lg:w-20 shrink-0">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={cn(
                  "relative aspect-square rounded-xl overflow-hidden border-2 transition-all duration-200 btn-press bg-paper",
                  i === currentIndex
                    ? "border-accent shadow-glow-blue"
                    : "border-line hover:border-accent/50"
                )}
                aria-label={`Voir image ${i + 1}`}
                aria-current={i === currentIndex}
              >
                <Image
                  src={img}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </button>
            ))}
          </div>
        )}

        <div
          className={cn(
            "relative flex-1 aspect-square rounded-2xl overflow-hidden border border-line bg-paper shadow-lift",
            nightMode && "night-mode-led"
          )}
        >
          <Image
            src={images[currentIndex]}
            alt={`${productName} - image ${currentIndex + 1}`}
            fill
            className={cn(
              "object-contain p-6 transition-all duration-500",
              nightMode && "night-mode-filter"
            )}
            priority
            sizes="(max-width: 1024px) 50vw, 540px"
          />
          {nightOverlay}

          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 bg-card/90 backdrop-blur-sm border border-line rounded-full px-3 py-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  className="min-w-[28px] min-h-[28px] flex items-center justify-center btn-press"
                  aria-label={`Image ${i + 1}`}
                >
                  <span
                    className={cn(
                      "block rounded-full transition-all",
                      i === currentIndex
                        ? "w-2 h-2 bg-accent"
                        : "w-1.5 h-1.5 bg-muted"
                    )}
                  />
                </button>
              ))}
            </div>
          )}

          <NightModeToggle
            nightMode={nightMode}
            onToggle={() => setNightMode(!nightMode)}
            className="bottom-4 right-4"
          />
        </div>
      </div>
    </>
  );
}

function NightModeToggle({
  nightMode,
  onToggle,
  className,
}: {
  nightMode: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "absolute bottom-4 right-4 w-11 h-11 rounded-full flex items-center justify-center btn-press z-10",
        nightMode
          ? "bg-success/20 text-success shadow-lift"
          : "bg-card/90 text-ink backdrop-blur-sm border border-line shadow-lift",
        className
      )}
      aria-label={nightMode ? "Désactiver mode nuit" : "Activer mode nuit"}
    >
      {nightMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
}
