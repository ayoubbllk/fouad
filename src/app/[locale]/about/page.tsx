import Button from "@/components/ui/Button";
import { Award, Cpu, Globe, Shield } from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";
import { getPageSeo } from "@/lib/seo/copy";
import { buildPageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = params.locale as Locale;
  if (!isLocale(locale)) return {};
  const seo = getPageSeo(locale, "about");
  return buildPageMetadata({
    locale,
    path: "/about",
    title: seo.title,
    description: seo.description,
  });
}

const milestones = [
  { year: "2010", event: "Création — spécialisation contrôle d'accès RFID" },
  { year: "2016", event: "Ouverture du showroom technique à Paris" },
  { year: "2020", event: "Lancement de la plateforme e-commerce B2B/B2C" },
  { year: "2024", event: "Certification partenaire installateurs — 500+ pros" },
];

const values = [
  {
    icon: Shield,
    title: "Rigueur matériel",
    desc: "Chaque référence est validée en laboratoire avant intégration au catalogue.",
  },
  {
    icon: Cpu,
    title: "Expertise technique",
    desc: "Équipe formée aux protocoles Wiegand, OSDP, MIFARE et normes EN.",
  },
  {
    icon: Globe,
    title: "Transition digitale",
    desc: "Outils en ligne : configurateur de kit, guides interactifs, devis instantané.",
  },
  {
    icon: Award,
    title: "Engagement qualité",
    desc: "Garantie constructeur, SAV réactif et stock permanent des best-sellers.",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto">
      <section className="relative px-4 md:px-8 py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/5 to-transparent" />
        <div className="relative z-10 max-w-3xl">
          <p className="tech-label text-accent mb-4">
            Notre histoire
          </p>
          <h1 className="font-display font-bold text-3xl md:text-5xl text-ink leading-tight">
            L&apos;expertise sécurité au service de vos accès
          </h1>
          <p className="font-sans text-muted text-lg mt-6 leading-relaxed">
            Hi Tech & Accessories est né de la conviction que le contrôle
            d&apos;accès professionnel doit être accessible, fiable et
            parfaitement documenté — pour les installateurs comme pour les
            particuliers exigeants.
          </p>
        </div>
      </section>

      <section className="px-4 md:px-8 py-12 grid grid-cols-1 md:grid-cols-2 gap-10 items-center border-t border-line">
        <div className="relative h-64 md:h-80 rounded-xl overflow-hidden">
          <Image
            src="/uploads/products/robisan-crypto-1.jpg"
            alt="Équipe technique Hi Tech & Accessories"
            fill
            className="object-cover"
            sizes="(max-width:768px) 100vw, 50vw"
          />
        </div>
        <div>
          <h2 className="font-display font-bold text-2xl text-ink mb-4">
            Une sélection exigeante
          </h2>
          <p className="font-sans text-muted leading-relaxed mb-4">
            Nous ne distribuons que du matériel testé en conditions réelles :
            cycles de verrouillage, résistance aux intempéries, compatibilité
            badge multi-marques. Notre showroom permet aux professionnels de
            valider leurs choix avant commande.
          </p>
          <p className="font-sans text-muted leading-relaxed">
            La transition vers le digital — configurateur Chain-Reaction Kit,
            recherche par fréquence RFID, guides techniques — accélère vos
            installations sans compromis sur la qualité.
          </p>
        </div>
      </section>

      <section className="px-4 md:px-8 py-12 border-t border-line">
        <h2 className="font-display font-bold text-2xl text-ink mb-8 text-center">
          Nos valeurs
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {values.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-card border border-line rounded-xl p-5 text-center hover:border-accent/50 transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mx-auto mb-3">
                <Icon className="w-5 h-5 text-accent" />
              </div>
              <h3 className="font-display font-semibold text-ink text-sm">
                {title}
              </h3>
              <p className="text-xs font-sans text-muted mt-2">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 md:px-8 py-12 border-t border-line">
        <h2 className="font-display font-bold text-2xl text-ink mb-8">
          Chronologie
        </h2>
        <div className="space-y-4">
          {milestones.map((m) => (
            <div
              key={m.year}
              className="flex items-center gap-4 bg-card border border-line rounded-xl p-4 hover:border-accent/30 transition-all duration-300"
            >
              <span className="font-display font-bold text-accent text-lg w-16 shrink-0">
                {m.year}
              </span>
              <span className="font-sans text-ink text-sm">{m.event}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 md:px-8 py-12 text-center border-t border-line">
        <h2 className="font-display font-bold text-xl text-ink mb-4">
          Prêt à sécuriser vos accès ?
        </h2>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/products">
            <Button variant="primary" size="lg">
              Voir le catalogue
            </Button>
          </Link>
          <Link href="/contact">
            <Button variant="outline" size="lg">
              Nous contacter
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
