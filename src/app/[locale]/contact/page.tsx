import ContactForm from "@/components/forms/ContactForm";
import { isLocale, type Locale } from "@/i18n/config";
import { getPageSeo } from "@/lib/seo/copy";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = params.locale as Locale;
  if (!isLocale(locale)) return {};
  const seo = getPageSeo(locale, "contact");
  return buildPageMetadata({
    locale,
    path: "/contact",
    title: seo.title,
    description: seo.description,
  });
}

const contactInfo = [
  {
    icon: MapPin,
    label: "Showroom",
    value: "12 Rue de la Sécurité, 75011 Paris",
    sub: "Sur rendez-vous — Lun-Ven 9h-18h",
  },
  {
    icon: Phone,
    label: "Téléphone",
    value: "+33 1 23 45 67 89",
    sub: "Support technique & commandes",
  },
  {
    icon: Mail,
    label: "Email",
    value: "contact@hitech-accessories.fr",
    sub: "Réponse sous 24h ouvrées",
  },
  {
    icon: Clock,
    label: "Horaires",
    value: "Lundi — Vendredi : 9h — 18h",
    sub: "Samedi : 10h — 13h (showroom)",
  },
];

export default function ContactPage() {
  return (
    <div className="max-w-6xl mx-auto">
      <section className="px-4 md:px-8 py-12 md:py-16 border-b border-line">
        <p className="tech-label text-accent mb-3">
          Contact
        </p>
        <h1 className="font-display font-bold text-3xl md:text-4xl text-ink">
          Parlons de votre projet
        </h1>
        <p className="font-sans text-muted text-base mt-4 max-w-2xl">
          Particulier ou professionnel, notre équipe vous répond avec des
          conseils techniques précis et des devis adaptés à votre installation.
        </p>
      </section>

      <div className="px-4 md:px-8 py-12 grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Contact info */}
        <div className="space-y-4">
          {contactInfo.map(({ icon: Icon, label, value, sub }) => (
            <div
              key={label}
              className="flex items-start gap-4 bg-card border border-line rounded-xl p-5 hover:border-accent/30 transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-xs font-sans text-muted uppercase tracking-wider">
                  {label}
                </p>
                <p className="font-display font-semibold text-ink mt-1">
                  {value}
                </p>
                <p className="text-xs font-sans text-muted mt-0.5">{sub}</p>
              </div>
            </div>
          ))}

          <div className="rounded-xl overflow-hidden border border-line h-48 bg-card flex items-center justify-center">
            <p className="text-sm font-sans text-muted">
              Carte — 12 Rue de la Sécurité, Paris 11e
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-card border border-line rounded-xl p-6 md:p-8">
          <h2 className="font-display font-bold text-lg text-ink mb-6">
            Formulaire de contact
          </h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
