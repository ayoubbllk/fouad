"use client";

import Button from "@/components/ui/Button";
import { useToastStore } from "@/store/toastStore";
import { submitQuote } from "@/lib/api/client";
import { FormEvent, useState } from "react";

const inputClass =
  "w-full h-12 px-4 bg-card border border-line rounded-lg text-ink font-sans text-sm outline-none focus:border-accent focus:shadow-glow-blue transition-all duration-300";

const labelClass = "block text-xs font-sans text-muted mb-1.5 uppercase tracking-wider";

export default function QuoteForm() {
  const addToast = useToastStore((s) => s.addToast);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    company: "",
    email: "",
    service: "etude-projet",
    details: "",
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await submitQuote(form);
    setLoading(false);

    if (res.success) {
      addToast("Demande de devis envoyée — un expert vous contacte sous 48h.", "success");
      setForm({ company: "", email: "", service: "etude-projet", details: "" });
    } else {
      addToast(res.error ?? "Erreur d'envoi", "error");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <label htmlFor="company" className={labelClass}>Entreprise / Raison sociale</label>
        <input
          id="company"
          type="text"
          required
          value={form.company}
          onChange={(e) => setForm({ ...form, company: e.target.value })}
          className={inputClass}
          placeholder="Société d'installation"
        />
      </div>
      <div>
        <label htmlFor="quote-email" className={labelClass}>Email professionnel</label>
        <input
          id="quote-email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className={inputClass}
          placeholder="devis@entreprise.fr"
        />
      </div>
      <div>
        <label htmlFor="service" className={labelClass}>Service souhaité</label>
        <select
          id="service"
          value={form.service}
          onChange={(e) => setForm({ ...form, service: e.target.value })}
          className={inputClass}
        >
          <option value="etude-projet">Étude de projet</option>
          <option value="configuration-centrale">Configuration centrale d&apos;accès</option>
          <option value="assistance-pose">Assistance à la pose</option>
          <option value="maintenance">Maintenance & SAV</option>
          <option value="formation">Formation installateurs</option>
        </select>
      </div>
      <div>
        <label htmlFor="details" className={labelClass}>Détails du projet</label>
        <textarea
          id="details"
          required
          rows={4}
          value={form.details}
          onChange={(e) => setForm({ ...form, details: e.target.value })}
          className={`${inputClass} h-auto py-3 resize-none`}
          placeholder="Nombre de points d'accès, type de bâtiment, délais..."
        />
      </div>
      <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading}>
        {loading ? "Envoi..." : "Demander un devis gratuit"}
      </Button>
    </form>
  );
}
