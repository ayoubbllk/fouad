"use client";

import QuoteForm from "@/components/forms/QuoteForm";
import { services } from "@/data/services";
import { SERVICES_MEDIA } from "@/data/services-media";
import { cn } from "@/lib/utils";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowDown, Check, Clock, Shield, Users, Zap } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";

const STATS = [
  { icon: Clock, value: "48h", label: "Réponse devis" },
  { icon: Users, value: "500+", label: "Installateurs" },
  { icon: Shield, value: "100%", label: "Matériel testé" },
  { icon: Zap, value: "24/7", label: "Hotline pro" },
];

const PROCESS = [
  { step: "01", title: "Analyse", desc: "Audit technique de votre site et contraintes d'accès." },
  { step: "02", title: "Conception", desc: "Schéma, dimensionnement et liste matériel chiffrée." },
  { step: "03", title: "Déploiement", desc: "Assistance pose, paramétrage et tests de bout en bout." },
  { step: "04", title: "Suivi", desc: "Maintenance préventive et SAV réactif sur la durée." },
];

function ServicesHero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 0.8], [0.55, 0.85]);
  const orbY = useTransform(scrollYProgress, [0, 1], [0, -80]);

  return (
    <section
      ref={ref}
      className="relative h-[100svh] min-h-[600px] overflow-hidden flex items-end md:items-center"
    >
      <motion.div
        className="absolute inset-0 -z-20"
        style={{ y: bgY, scale: bgScale }}
      >
        <Image
          src={SERVICES_MEDIA.hero}
          alt=""
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
      </motion.div>

      <motion.div
        className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-ink/30"
        style={{ opacity: overlayOpacity }}
      />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_30%_20%,_rgba(0,168,255,0.25),_transparent_60%)]" />

      <motion.div
        style={{ y: orbY }}
        className="absolute top-1/4 end-[15%] w-64 h-64 rounded-full bg-accent/20 blur-3xl -z-10 pointer-events-none"
      />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 pb-24 md:pb-0 pt-32"
      >
        <p className="tech-label text-accent mb-4">Services professionnels</p>
        <h1 className="font-display font-bold text-4xl sm:text-5xl md:text-7xl text-white leading-[1.05] max-w-4xl text-balance">
          L&apos;expertise contrôle d&apos;accès,{" "}
          <span className="text-accent">du plan à la mise en service</span>
        </h1>
        <p className="font-sans text-white/75 text-base md:text-xl mt-6 max-w-2xl leading-relaxed">
          De l&apos;étude de faisabilité à la maintenance, nos ingénieurs
          sécurité accompagnent installateurs et intégrateurs sur chaque phase
          de vos projets.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {["Études", "Configuration", "Pose", "SAV", "Formation"].map((tag) => (
            <span
              key={tag}
              className="px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider bg-white/10 backdrop-blur-md border border-white/20 text-white/90"
            >
              {tag}
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div
        style={{ opacity: contentOpacity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/50"
      >
        <span className="tech-label text-white/40">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown className="w-5 h-5" />
        </motion.div>
      </motion.div>
    </section>
  );
}

function StatsBar() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [60, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0, 1]);

  return (
    <motion.section
      ref={ref}
      style={{ y, opacity }}
      className="relative z-20 -mt-16 md:-mt-20 mx-4 md:mx-8 max-w-7xl md:mx-auto"
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-line rounded-2xl overflow-hidden shadow-lift-lg border border-line">
        {STATS.map(({ icon: Icon, value, label }) => (
          <div
            key={label}
            className="bg-card px-5 py-6 md:py-8 flex flex-col items-center text-center group hover:bg-accent/5 transition-colors duration-500"
          >
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-3 group-hover:bg-accent group-hover:shadow-glow-blue transition-all duration-500">
              <Icon className="w-5 h-5 text-accent group-hover:text-white transition-colors duration-500" />
            </div>
            <span className="font-display font-bold text-2xl md:text-3xl text-ink">
              {value}
            </span>
            <span className="tech-label text-muted mt-1">{label}</span>
          </div>
        ))}
      </div>
    </motion.section>
  );
}

function ServiceStickyCard({
  index,
  service,
  image,
}: {
  index: number;
  service: (typeof services)[number];
  image: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const isEven = index % 2 === 0;
  const number = String(index + 1).padStart(2, "0");

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const cardScale = useTransform(scrollYProgress, [0.2, 0.5, 0.8], [0.92, 1, 0.96]);
  const cardOpacity = useTransform(scrollYProgress, [0, 0.15, 0.85, 1], [0, 1, 1, 0.6]);
  const imageY = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.1, 1, 1.05]);
  const contentX = useTransform(
    scrollYProgress,
    [0.2, 0.6],
    isEven ? [40, 0] : [-40, 0]
  );
  const numberY = useTransform(scrollYProgress, [0, 1], [30, -30]);
  const lineWidth = useTransform(scrollYProgress, [0.3, 0.6], ["0%", "100%"]);

  return (
    <section ref={ref} className="relative h-[180vh] md:h-[200vh]">
      <div className="sticky top-0 h-screen flex items-center overflow-hidden">
        <motion.div
          style={{ scale: cardScale, opacity: cardOpacity }}
          className="w-full max-w-7xl mx-auto px-4 md:px-8"
        >
          <div
            className={cn(
              "grid grid-cols-1 lg:grid-cols-2 gap-0 rounded-[28px] overflow-hidden border border-line shadow-lift-lg bg-card",
              !isEven && "lg:[direction:rtl]"
            )}
          >
            <div className="relative h-72 sm:h-80 lg:h-[520px] overflow-hidden lg:[direction:ltr]">
              <motion.div
                className="absolute inset-0"
                style={{ y: imageY, scale: imageScale }}
              >
                <Image
                  src={image}
                  alt={service.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </motion.div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-ink/20" />

              <motion.span
                style={{ y: numberY }}
                className="absolute bottom-4 start-4 lg:bottom-8 lg:start-8 font-display font-bold text-white/[0.15] text-[100px] md:text-[140px] leading-none select-none pointer-events-none"
              >
                {number}
              </motion.span>
            </div>

            <motion.div
              style={{ x: contentX }}
              className="relative flex flex-col justify-center p-8 md:p-12 lg:p-14 lg:[direction:ltr]"
            >
              <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/30 flex items-center justify-center mb-6">
                <service.icon className="w-7 h-7 text-accent" />
              </div>

              <h2 className="font-display font-bold text-2xl md:text-4xl text-ink leading-tight">
                {service.title}
              </h2>
              <p className="font-sans text-muted text-base md:text-lg mt-4 leading-relaxed">
                {service.description}
              </p>

              <ul className="mt-8 space-y-3">
                {service.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 text-sm md:text-base font-sans text-ink/85"
                  >
                    <span className="w-5 h-5 rounded-full bg-success/15 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-success" />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>

              <motion.div
                style={{ width: lineWidth }}
                className="h-1 rounded-full bg-accent mt-8 origin-left"
              />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function ProcessSection() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  const headerY = useTransform(scrollYProgress, [0, 0.5], [48, -16]);
  const lineX = useTransform(scrollYProgress, [0.2, 0.7], ["-20%", "0%"]);

  return (
    <section
      ref={ref}
      className="relative py-24 md:py-32 overflow-hidden bg-ink"
    >
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-0 opacity-20"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,_rgba(0,168,255,0.4),_transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_50%,_rgba(16,185,129,0.2),_transparent_50%)]" />
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        <motion.div style={{ y: headerY }} className="text-center mb-16 md:mb-20">
          <p className="tech-label text-accent">Notre méthode</p>
          <h2 className="font-display font-bold text-3xl md:text-5xl text-white mt-4 text-balance">
            Un accompagnement structuré, étape par étape
          </h2>
        </motion.div>

        <div className="relative">
          <motion.div
            style={{ x: lineX }}
            className="hidden md:block absolute top-12 start-0 end-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS.map((item, i) => (
              <ProcessCard key={item.step} index={i} scrollYProgress={scrollYProgress} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProcessCard({
  index,
  scrollYProgress,
  item,
}: {
  index: number;
  scrollYProgress: MotionValue<number>;
  item: (typeof PROCESS)[number];
}) {
  const y = useTransform(
    scrollYProgress,
    [0.1 + index * 0.05, 0.5 + index * 0.05],
    [80, 0]
  );
  const opacity = useTransform(
    scrollYProgress,
    [0.1 + index * 0.05, 0.4 + index * 0.05],
    [0, 1]
  );

  return (
    <motion.div style={{ y, opacity }} className="relative group">
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 md:p-8 hover:bg-white/10 hover:border-accent/40 transition-all duration-500 h-full">
        <span className="font-display font-bold text-4xl text-accent/30 group-hover:text-accent transition-colors duration-500">
          {item.step}
        </span>
        <h3 className="font-display font-bold text-white text-xl mt-4">
          {item.title}
        </h3>
        <p className="text-white/60 text-sm mt-3 leading-relaxed">{item.desc}</p>
        <div className="mt-5 h-0.5 w-8 rounded-full bg-accent group-hover:w-full transition-all duration-700" />
      </div>
    </motion.div>
  );
}

function QuoteSection() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["-15%", "15%"]);
  const cardY = useTransform(scrollYProgress, [0, 0.5], [80, -20]);
  const cardRotate = useTransform(scrollYProgress, [0, 0.5], [2, 0]);
  const orbY = useTransform(scrollYProgress, [0, 1], [60, -60]);

  return (
    <section ref={ref} className="relative py-24 md:py-32 overflow-hidden">
      <motion.div className="absolute inset-0 -z-20" style={{ y: bgY }}>
        <Image
          src={SERVICES_MEDIA.quote}
          alt=""
          fill
          className="object-cover scale-110"
          sizes="100vw"
        />
      </motion.div>

      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-paper/95 via-paper/90 to-accent/10" />

      <motion.div
        style={{ y: orbY }}
        className="absolute top-20 start-[5%] w-80 h-80 rounded-full bg-accent/10 blur-3xl -z-10 pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <p className="tech-label text-accent">Devis gratuit</p>
            <h2 className="font-display font-bold text-3xl md:text-5xl text-ink mt-4 leading-tight text-balance">
              Parlons de votre prochain projet
            </h2>
            <p className="font-sans text-muted text-base md:text-lg mt-5 leading-relaxed max-w-md">
              Décrivez-nous votre installation : un expert contrôle d&apos;accès
              vous répond sous 48h avec une proposition technique chiffrée.
            </p>

            <div className="mt-10 space-y-4">
              {[
                "Réponse garantie sous 48h ouvrées",
                "Proposition technique sans engagement",
                "Accompagnement par un ingénieur certifié",
              ].map((point) => (
                <div key={point} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-success/15 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 text-success" />
                  </span>
                  <span className="text-sm md:text-base text-ink/80 font-sans">
                    {point}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <motion.div
            style={{ y: cardY, rotate: cardRotate }}
            className="bg-card/80 backdrop-blur-xl border border-line rounded-[28px] p-6 md:p-10 shadow-lift-lg"
          >
            <QuoteForm />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default function ServicesPageContent() {
  return (
    <div className="overflow-x-hidden">
      <ServicesHero />
      <StatsBar />

      <section className="pt-20 md:pt-28 pb-8">
        <div className="max-w-7xl mx-auto px-4 md:px-8 text-center mb-4 md:mb-8">
          <p className="tech-label text-accent">Nos expertises</p>
          <h2 className="font-display font-bold text-3xl md:text-5xl text-ink mt-4 text-balance">
            Cinq piliers pour vos installations
          </h2>
          <p className="text-muted text-base md:text-lg mt-4 max-w-2xl mx-auto">
            Chaque service est pensé pour les installateurs et intégrateurs qui
            exigent fiabilité, réactivité et documentation complète.
          </p>
        </div>

        {services.map((service, index) => (
          <ServiceStickyCard
            key={service.id}
            index={index}
            service={service}
            image={SERVICES_MEDIA.services[service.id as keyof typeof SERVICES_MEDIA.services]}
          />
        ))}
      </section>

      <ProcessSection />
      <QuoteSection />
    </div>
  );
}
