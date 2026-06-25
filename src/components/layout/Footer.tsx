"use client";

import NewsletterForm from "@/components/forms/NewsletterForm";
import { LocalizedLink, useT } from "@/context/LocaleContext";
import { CreditCard, Headphones, Lock, Shield, Truck } from "lucide-react";

export default function Footer() {
  const dict = useT();

  const legalLinks = [
    { label: dict.footer.legalNotice, href: "#" },
    { label: dict.footer.terms, href: "#" },
    { label: dict.footer.privacy, href: "#" },
    { label: dict.footer.returns, href: "#" },
  ];

  const navLinks = [
    { label: dict.nav.catalog, href: "/products" },
    { label: dict.nav.services, href: "/services" },
    { label: dict.footer.blogGuides, href: "/blog" },
    { label: dict.nav.about, href: "/about" },
    { label: dict.nav.contact, href: "/contact" },
  ];

  const reassurance = [
    { icon: Shield, label: dict.footer.securePay },
    { icon: Truck, label: dict.footer.delivery },
    { icon: Headphones, label: dict.footer.support },
    { icon: CreditCard, label: dict.footer.quote },
  ];

  return (
    <footer className="mt-auto">
      <div className="border-t border-line bg-card">
        <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {reassurance.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-3 justify-center md:justify-start"
            >
              <div className="w-10 h-10 rounded-full bg-paper border border-line flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-accent" />
              </div>
              <span className="text-xs font-sans text-ink font-medium">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-elevated text-ink border-t border-line">
        <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <LocalizedLink href="/" className="flex items-center gap-2.5 mb-4">
              <span className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center">
                <Lock className="w-5 h-5 text-accent" />
              </span>
              <span className="font-display font-bold text-sm text-ink tracking-tight">
                {dict.common.brand}
              </span>
            </LocalizedLink>
            <p className="text-sm font-sans text-muted leading-relaxed">
              {dict.footer.desc}
            </p>
            <nav className="flex flex-col gap-2 mt-5">
              {navLinks.map((link) => (
                <LocalizedLink
                  key={link.href}
                  href={link.href}
                  className="text-sm font-sans text-muted hover:text-accent transition-colors duration-300"
                >
                  {link.label}
                </LocalizedLink>
              ))}
            </nav>
          </div>

          <div>
            <h3 className="tech-label text-accent mb-3">
              {dict.footer.newsletter}
            </h3>
            <p className="text-sm font-sans text-muted mb-4">
              {dict.footer.newsletterDesc}
            </p>
            <NewsletterForm />
          </div>

          <div>
            <h3 className="tech-label text-accent mb-3">
              {dict.footer.legal}
            </h3>
            <nav className="flex flex-col gap-2">
              {legalLinks.map((link) => (
                <LocalizedLink
                  key={link.label}
                  href={link.href}
                  className="text-sm font-sans text-muted hover:text-accent transition-colors duration-300"
                >
                  {link.label}
                </LocalizedLink>
              ))}
            </nav>
            <div className="mt-6 text-xs font-sans text-muted space-y-1">
              <p>12 Rue de la Sécurité, 75011 Paris</p>
              <p>contact@hitech-accessories.fr</p>
              <p>+33 1 23 45 67 89</p>
            </div>
          </div>
        </div>

        <div className="border-t border-line-dark py-4 text-center">
          <p className="text-xs font-sans text-muted">
            © {new Date().getFullYear()} {dict.common.brand} —{" "}
            {dict.common.allRights}
          </p>
        </div>
      </div>
    </footer>
  );
}
