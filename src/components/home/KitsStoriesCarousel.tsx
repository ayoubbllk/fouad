"use client";

import { LocalizedLink, useLocale, useT } from "@/context/LocaleContext";
import { getHomeKits } from "@/data/home-kits";
import { t } from "@/i18n/get-dictionary";
import { cn, formatPrice } from "@/lib/utils";
import type { Kit } from "@/types/kit";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  type PanInfo,
} from "framer-motion";
import { ChevronLeft, ChevronRight, Package } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

const AUTO_MS = 5500;
const SWIPE_THRESHOLD = 50;

export default function KitsStoriesCarousel() {
  const dict = useT();
  const { locale } = useLocale();
  const fallbackKits = getHomeKits(dict);
  const [kits, setKits] = useState<Kit[]>(fallbackKits);
  const stories = dict.home.sections.kits.stories;
  const total = kits.length;

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const dragX = useMotionValue(0);
  const ringScrollRef = useRef<HTMLDivElement>(null);

  const goTo = useCallback(
    (next: number) => {
      const wrapped = ((next % total) + total) % total;
      setDirection(next > index ? 1 : -1);
      setIndex(wrapped);
      setProgress(0);
    },
    [index, total]
  );

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    setKits(getHomeKits(dict));
  }, [dict]);

  useEffect(() => {
    let mounted = true;
    fetch(`/api/kits?locale=${locale}`)
      .then((r) => r.json())
      .then((res) => {
        if (!mounted) return;
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          setKits(res.data);
        }
      })
      .catch(() => undefined);

    return () => {
      mounted = false;
    };
  }, [locale]);

  useEffect(() => {
    if (paused) return;
    const start = performance.now();
    let frame: number;

    const tick = (now: number) => {
      const elapsed = now - start;
      setProgress(Math.min((elapsed / AUTO_MS) * 100, 100));
      if (elapsed >= AUTO_MS) {
        next();
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [index, next, paused]);

  useEffect(() => {
    const container = ringScrollRef.current;
    if (!container) return;
    const ring = container.children[index] as HTMLElement | undefined;
    ring?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [index]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const offset = info.offset.x;
    const velocity = info.velocity.x;
    const isRtl = locale === "ar";
    const swipe = isRtl ? -offset : offset;

    if (swipe < -SWIPE_THRESHOLD || velocity < -400) {
      next();
    } else if (swipe > SWIPE_THRESHOLD || velocity > 400) {
      prev();
    }
    dragX.set(0);
    setPaused(false);
  };

  const kit = kits[index];
  const ChevronPrev = locale === "ar" ? ChevronRight : ChevronLeft;
  const ChevronNext = locale === "ar" ? ChevronLeft : ChevronRight;

  const slideVariants = {
    enter: (d: number) => ({
      x: d > 0 ? "100%" : "-100%",
      opacity: 0.6,
    }),
    center: { x: "0%", opacity: 1 },
    exit: (d: number) => ({
      x: d > 0 ? "-100%" : "100%",
      opacity: 0.6,
    }),
  };

  return (
    <div
      aria-roledescription="carousel"
      aria-label={stories.ariaLabel}
    >
      <div
        ref={ringScrollRef}
        className="flex gap-4 overflow-x-auto pb-6 scrollbar-hide snap-x snap-mandatory -mx-1 px-1"
      >
        {kits.map((k, i) => {
          const active = i === index;
          return (
            <button
              key={k.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`${stories.goToKit} ${k.name}`}
              aria-current={active ? "true" : undefined}
              className="flex flex-col items-center gap-2 shrink-0 snap-center btn-press"
            >
              <div
                className={cn(
                  "rounded-full p-[3px] transition-all duration-300",
                  active
                    ? "bg-gradient-to-br from-accent via-accent-deep to-success scale-105 shadow-glow-blue"
                    : "bg-gradient-to-br from-accent/60 via-accent-deep/60 to-success/60"
                )}
              >
                <div className="relative w-[72px] h-[72px] md:w-[80px] md:h-[80px] rounded-full overflow-hidden border-2 border-paper bg-card">
                  <Image
                    src={k.image}
                    alt={k.name}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </div>
              </div>
              <span
                className={cn(
                  "text-[11px] font-sans text-center max-w-[80px] leading-tight line-clamp-2 transition-colors",
                  active ? "text-ink font-medium" : "text-muted"
                )}
              >
                {k.name}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative mx-auto max-w-[320px] sm:max-w-[360px]">
        <div className="relative aspect-[9/16] rounded-[28px] overflow-hidden border border-line shadow-lift bg-ink select-none">
          <div className="absolute top-0 inset-x-0 z-30 flex gap-1.5 p-3 pt-4">
            {kits.map((k, i) => (
              <button
                key={k.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`${stories.goToKit} ${k.name}`}
                className="flex-1 h-[3px] rounded-full bg-white/25 overflow-hidden"
              >
                <span
                  className="block h-full bg-white rounded-full"
                  style={{
                    width:
                      i < index ? "100%" : i === index ? `${progress}%` : "0%",
                  }}
                />
              </button>
            ))}
          </div>

          <div className="absolute top-11 inset-x-0 z-30 px-4 flex items-center gap-2.5">
            <div className="relative w-9 h-9 rounded-full border-2 border-white overflow-hidden shrink-0">
              <Image
                src={kit.image}
                alt=""
                fill
                className="object-cover"
                sizes="36px"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white text-sm font-display font-semibold truncate leading-tight">
                {kit.name}
              </p>
              <p className="text-white/65 text-[10px] font-sans truncate">
                {kit.badge}
              </p>
            </div>
            <Package className="w-4 h-4 text-white/70 shrink-0" />
          </div>

          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={index}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.15}
              style={{ x: dragX }}
              onDragStart={() => setPaused(true)}
              onDragEnd={onDragEnd}
              onPointerDown={() => setPaused(true)}
              onPointerUp={() => setPaused(false)}
              onPointerLeave={() => setPaused(false)}
              className="absolute inset-0 cursor-grab active:cursor-grabbing"
            >
              <Image
                src={kit.image}
                alt={kit.name}
                fill
                className="object-cover scale-105"
                sizes="(max-width: 640px) 90vw, 360px"
                priority={index === 0}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/25 to-ink/40" />
            </motion.div>
          </AnimatePresence>

          <button
            type="button"
            onClick={prev}
            aria-label={dict.home.carousel.prev}
            className="absolute inset-y-0 start-0 w-[28%] z-20"
          />
          <button
            type="button"
            onClick={next}
            aria-label={dict.home.carousel.next}
            className="absolute inset-y-0 end-0 w-[28%] z-20"
          />

          <div className="absolute bottom-0 inset-x-0 z-30 p-5 pb-6 pointer-events-none">
            <span className="inline-block tech-label text-white bg-accent/90 px-2.5 py-1 rounded-full mb-3">
              {kit.badge}
            </span>
            <h3 className="font-display font-bold text-white text-xl leading-tight">
              {kit.name}
            </h3>
            <p className="text-white/75 text-xs font-sans mt-1.5">
              {t(dict.home.sections.kits.productsCount, { count: kit.items.length })}
            </p>
            <p className="font-display font-bold text-white text-2xl mt-3">
              {formatPrice(kit.price, locale)}
            </p>
            <LocalizedLink
              href={`/products/${kit.items[0]}`}
              className="pointer-events-auto mt-4 inline-flex items-center justify-center w-full py-3 px-4 rounded-xl bg-white text-ink font-display font-semibold text-sm btn-press hover:bg-accent hover:text-white transition-colors duration-300"
            >
              {stories.viewKit}
            </LocalizedLink>
          </div>

          <div className="absolute bottom-24 end-3 z-40 flex flex-col gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label={dict.home.carousel.prev}
              className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-white btn-press hover:bg-white/25 transition-colors"
            >
              <ChevronPrev className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={dict.home.carousel.next}
              className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-white btn-press hover:bg-white/25 transition-colors"
            >
              <ChevronNext className="w-4 h-4" />
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-muted font-sans mt-4">
          {stories.swipeHint}
        </p>
      </div>
    </div>
  );
}
