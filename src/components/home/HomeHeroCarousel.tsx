"use client";

import { LocalizedLink, useLocale, useT } from "@/context/LocaleContext";
import Button from "@/components/ui/Button";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useTransform,
  type PanInfo,
} from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { HOME_MEDIA } from "@/data/home-media";

const AUTO_MS = 6000;
const SWIPE_THRESHOLD = 60;

export default function HomeHeroCarousel() {
  const dict = useT();
  const { locale } = useLocale();
  const slides = dict.home.carousel.slides;
  const total = slides.length;

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const dragX = useMotionValue(0);

  useEffect(() => {
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const scrollHintOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  const goTo = useCallback(
    (next: number) => {
      const wrapped = (next + total) % total;
      setDirection(next > index ? 1 : -1);
      setIndex(wrapped);
      setProgress(0);
    },
    [index, total]
  );

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (reducedMotion) return;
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
  }, [index, next, reducedMotion]);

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
  };

  const slide = slides[index];
  const slideImage = HOME_MEDIA.carousel[index] ?? HOME_MEDIA.carousel[0];
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const ChevronPrev = locale === "ar" ? ChevronRight : ChevronLeft;
  const ChevronNext = locale === "ar" ? ChevronLeft : ChevronRight;
  const slideNumber = String(index + 1).padStart(2, "0");
  const totalNumber = String(total).padStart(2, "0");

  const imageVariants = {
    enter: { opacity: 0, scale: 1.06 },
    center: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.02 },
  };

  const textVariants = {
    enter: (d: number) => ({
      opacity: 0,
      x: d > 0 ? 32 : -32,
    }),
    center: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
    },
    exit: (d: number) => ({
      opacity: 0,
      x: d > 0 ? -24 : 24,
      transition: { duration: 0.25 },
    }),
  };

  return (
    <section
      ref={sectionRef}
      className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink"
      aria-roledescription="carousel"
      aria-label={dict.home.carousel.ariaLabel}
    >
      {/* Images */}
      <AnimatePresence initial={false} custom={direction} mode="sync">
        <motion.div
          key={index}
          custom={direction}
          variants={imageVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.12}
          style={{ x: dragX }}
          onDragEnd={onDragEnd}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        >
          <Image
            src={slideImage}
            alt={slide.title}
            fill
            priority={index === 0}
            className="object-cover object-center md:object-[center_30%]"
            sizes="100vw"
          />
        </motion.div>
      </AnimatePresence>

      {/* Overlays — lisibilité sans cacher le produit */}
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/15 md:from-ink/95 md:via-ink/55 md:to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-ink/25 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(0,168,255,0.18),transparent_55%)] pointer-events-none" />

      {/* Contenu */}
      <motion.div
        style={{
          y: reducedMotion ? 0 : contentY,
          opacity: reducedMotion ? 1 : contentOpacity,
        }}
        className="relative z-10 h-full max-w-7xl mx-auto px-5 md:px-10 lg:px-14 flex flex-col justify-end md:justify-center pb-28 md:pb-0 pt-24"
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={index}
            custom={direction}
            variants={textVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-3 mb-5 md:mb-6">
              <span className="tech-label text-accent">{slide.label}</span>
              <span className="h-px w-8 bg-accent/50" />
              <span className="tech-label text-white/45">
                {slideNumber}/{totalNumber}
              </span>
            </div>

            <h1 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] text-white leading-[1.05] text-balance">
              {slide.title}
              <span className="block mt-1 text-accent">{slide.titleAccent}</span>
            </h1>

            <p className="font-sans text-white/75 text-sm md:text-lg mt-5 md:mt-6 leading-relaxed max-w-xl">
              {slide.desc}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mt-8 md:mt-9">
              <LocalizedLink href={slide.href} className="flex-1 sm:flex-none">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  className="sm:min-w-[220px] shadow-glow-blue"
                >
                  {slide.cta}
                  <Arrow className="w-5 h-5 ms-2" />
                </Button>
              </LocalizedLink>
              <LocalizedLink
                href={dict.home.carousel.proServices.href}
                className="flex-1 sm:flex-none"
              >
                <Button
                  variant="outline"
                  size="lg"
                  fullWidth
                  className="sm:min-w-[180px] border-white/30 text-white hover:bg-white hover:text-ink hover:border-white"
                >
                  {dict.home.carousel.proServices.label}
                </Button>
              </LocalizedLink>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              {dict.home.carousel.specs.map((spec) => (
                <span
                  key={spec.value}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur-sm"
                >
                  <span className="font-display font-semibold text-white text-sm">
                    {spec.value}
                  </span>
                  <span className="tech-label text-white/55">{spec.label}</span>
                </span>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Contrôles */}
      <div className="absolute bottom-8 md:bottom-10 start-5 md:start-10 lg:start-14 end-5 md:end-10 lg:end-14 z-20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 md:gap-3">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`${dict.home.carousel.goToSlide} ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className="relative h-1 rounded-full overflow-hidden bg-white/20 transition-all duration-300 hover:bg-accent/30"
              style={{ width: i === index ? 48 : 12 }}
            >
              {i === index && (
                <span
                  className="absolute inset-y-0 start-0 bg-accent rounded-full shadow-glow-blue"
                  style={{ width: `${progress}%` }}
                />
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="tech-label text-white/35 hidden sm:block">
            {slideNumber} — {totalNumber}
          </span>
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={prev}
              aria-label={dict.home.carousel.prev}
              className="w-11 h-11 rounded-full border border-white/15 bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:border-accent hover:text-accent hover:bg-accent/10 transition-all btn-press"
            >
              <ChevronPrev className="w-5 h-5" />
            </button>
            <button
              onClick={next}
              aria-label={dict.home.carousel.next}
              className="w-11 h-11 rounded-full border border-white/15 bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:border-accent hover:text-accent hover:bg-accent/10 transition-all btn-press"
            >
              <ChevronNext className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Scroll hint */}
      {!reducedMotion && (
        <motion.div
          style={{ opacity: scrollHintOpacity }}
          className="absolute bottom-6 start-1/2 -translate-x-1/2 z-10 hidden md:flex flex-col items-center gap-2 pointer-events-none text-white/45"
        >
          <span className="tech-label">{dict.home.carousel.scrollHint}</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown className="w-5 h-5" />
          </motion.div>
        </motion.div>
      )}
    </section>
  );
}
