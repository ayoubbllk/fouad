"use client";

import Button from "@/components/ui/Button";
import { useToastStore } from "@/store/toastStore";
import { submitContact } from "@/lib/api/client";
import { FormEvent, useState } from "react";

const inputClass =
  "w-full h-12 px-4 bg-card border border-line rounded-lg text-ink font-sans text-sm outline-none focus:border-accent focus:shadow-glow-blue transition-all duration-300";

const labelClass = "block text-xs font-sans text-muted mb-1.5 uppercase tracking-wider";

export default function ContactForm() {
  const addToast = useToastStore((s) => s.addToast);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    projectType: "particulier",
    message: "",
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await submitContact(form);
    setLoading(false);

    if (res.success) {
      addToast("Message envoyé — nous vous répondons sous 24h.", "success");
      setForm({ name: "", email: "", phone: "", projectType: "particulier", message: "" });
    } else {
      addToast(res.error ?? "Erreur d'envoi", "error");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="name" className={labelClass}>Nom complet</label>
          <input
            id="name"
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputClass}
            placeholder="Jean Dupont"
          />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Email</label>
          <input
            id="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={inputClass}
            placeholder="contact@entreprise.fr"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="phone" className={labelClass}>Téléphone</label>
          <input
            id="phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className={inputClass}
            placeholder="06 12 34 56 78"
          />
        </div>
        <div>
          <label htmlFor="projectType" className={labelClass}>Type de projet</label>
          <select
            id="projectType"
            value={form.projectType}
            onChange={(e) => setForm({ ...form, projectType: e.target.value })}
            className={inputClass}
          >
            <option value="particulier">Particulier</option>
            <option value="professionnel">Professionnel</option>
            <option value="installateur">Installateur</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="message" className={labelClass}>Message</label>
        <textarea
          id="message"
          required
          rows={5}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className={`${inputClass} h-auto py-3 resize-none`}
          placeholder="Décrivez votre projet de contrôle d'accès..."
        />
      </div>

      <Button type="submit" variant="green" size="lg" fullWidth disabled={loading}>
        {loading ? "Envoi..." : "Envoyer le message"}
      </Button>
    </form>
  );
}
