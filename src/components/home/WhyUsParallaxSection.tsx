"use client";

import { useT } from "@/context/LocaleContext";
import { HOME_MEDIA, type HomeWhyUsId } from "@/data/home-media";
import { HOME_WHY_ICONS } from "@/data/home-icons";
import { cn } from "@/lib/utils";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Image from "next/image";
import { useRef } from "react";

const CARD_OFFSETS = [
  { y: [100, -50] as [number, number], rotate: [-2, 0] as [number, number] },
  { y: [140, -90] as [number, number], rotate: [0, 0] as [number, number] },
  { y: [80, -30] as [number, number], rotate: [2, 0] as [number, number] },
];

function WhyUsCard({
  index,
  scrollYProgress,
  image,
  item,
}: {
  index: number;
  scrollYProgress: MotionValue<number>;
  image: string;
  item: {
    id: string;
    title: string;
    desc: string;
    highlight: string;
    highlightLabel: string;
  };
}) {
  const offset = CARD_OFFSETS[index] ?? CARD_OFFSETS[0];
  const y = useTransform(scrollYProgress, [0.15, 0.75], offset.y);
  const rotate = useTransform(scrollYProgress, [0.15, 0.75], offset.rotate);
  const imageY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const Icon = HOME_WHY_ICONS[item.id];
  const number = String(index + 1).padStart(2, "0");

  return (
    <motion.article
      style={{ y, rotate }}
      className={cn(
        "relative group rounded-[28px] overflow-hidden min-h-[420px] md:min-h-[500px] shadow-lift-lg border border-white/10",
        index === 1 && "md:-mt-16 md:z-20",
        index === 0 && "md:mt-8",
        index === 2 && "md:mt-4"
      )}
    >
      <motion.div
        className="absolute inset-0"
        style={{ y: imageY }}
      >
        <Image
          src={image}
          alt={item.title}
          fill
          className="object-cover scale-110 group-hover:scale-125 transition-transform duration-[1.2s]"
          sizes="(max-width: 768px) 100vw, 33vw"
          unoptimized={image.startsWith("/uploads/")}
        />
      </motion.div>

      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/15 group-hover:via-accent/40 transition-all duration-700" />
      <div className="absolute inset-0 bg-gradient-to-br from-accent/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

      <span className="absolute top-5 end-5 font-display font-bold text-white/[0.08] text-[120px] leading-none select-none pointer-events-none">
        {number}
      </span>

      <div className="relative z-10 flex flex-col justify-between h-full min-h-[420px] md:min-h-[500px] p-6 md:p-8">
        <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center group-hover:bg-accent group-hover:border-accent transition-all duration-500">
          {Icon && <Icon className="w-7 h-7 text-white" />}
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="font-display font-bold text-3xl md:text-4xl text-accent">
              {item.highlight}
            </span>
            <span className="tech-label text-white/70">{item.highlightLabel}</span>
          </div>
          <h3 className="font-display font-bold text-white text-2xl md:text-3xl leading-tight">
            {item.title}
          </h3>
          <p className="text-white/80 text-sm md:text-base mt-3 leading-relaxed max-w-sm">
            {item.desc}
          </p>
          <div className="mt-5 h-1 w-12 rounded-full bg-accent group-hover:w-24 transition-all duration-500" />
        </div>
      </div>
    </motion.article>
  );
}

export default function WhyUsParallaxSection() {
  const dict = useT();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["-18%", "18%"]);
  const orbY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const orb2Y = useTransform(scrollYProgress, [0, 1], [40, -80]);
  const headerY = useTransform(scrollYProgress, [0, 0.5], [48, -24]);
  const lineScale = useTransform(scrollYProgress, [0.1, 0.5], [0, 1]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-20 md:py-32"
      aria-labelledby="why-us-title"
    >
      <motion.div className="absolute inset-0 -z-20" style={{ y: bgY }}>
        <Image
          src={HOME_MEDIA.whyUs.background}
          alt=""
          fill
          className="object-cover scale-125"
          sizes="100vw"
        />
      </motion.div>

      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-paper/97 via-paper/88 to-accent/15" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_rgba(0,168,255,0.18),_transparent_55%)]" />

      <motion.div
        style={{ y: orbY }}
        className="absolute top-32 start-[10%] w-72 h-72 rounded-full bg-accent/15 blur-3xl -z-10 pointer-events-none"
      />
      <motion.div
        style={{ y: orb2Y }}
        className="absolute bottom-20 end-[8%] w-96 h-96 rounded-full bg-success/10 blur-3xl -z-10 pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <motion.div
          style={{ y: headerY }}
          className="text-center max-w-3xl mx-auto mb-14 md:mb-20"
        >
          <p className="tech-label text-accent">{dict.home.sections.whyUs.label}</p>
          <h2
            id="why-us-title"
            className="font-display font-bold text-4xl md:text-6xl text-ink mt-4 leading-[1.05] text-balance"
          >
            {dict.home.sections.whyUs.title}
          </h2>
          <p className="text-muted text-base md:text-lg mt-5 leading-relaxed">
            {dict.home.sections.whyUs.subtitle}
          </p>
          <motion.div
            style={{ scaleX: lineScale }}
            className="h-1 w-24 mx-auto mt-8 rounded-full bg-accent origin-center"
          />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-5 items-end">
          {dict.home.sections.whyUs.items.map((item, index) => (
            <WhyUsCard
              key={item.id}
              index={index}
              scrollYProgress={scrollYProgress}
              image={HOME_MEDIA.whyUs[item.id as HomeWhyUsId]}
              item={item}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
