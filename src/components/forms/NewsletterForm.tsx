"use client";

import { useLocale, useT } from "@/context/LocaleContext";
import Button from "@/components/ui/Button";
import { useToastStore } from "@/store/toastStore";
import { submitNewsletter } from "@/lib/api/client";
import { Mail } from "lucide-react";
import { FormEvent, useState } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const addToast = useToastStore((s) => s.addToast);
  const dict = useT();
  const { locale } = useLocale();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    const res = await submitNewsletter({ email, locale });
    setLoading(false);

    if (res.success) {
      addToast(dict.footer.newsletterSuccess, "success");
      setEmail("");
    } else {
      addToast(res.error ?? "Erreur", "error");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
      <div className="relative flex-1">
        <Mail className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={dict.footer.emailPlaceholder}
          required
          className="w-full h-11 ps-10 pe-4 bg-card border border-line rounded-full text-ink font-sans text-sm outline-none focus:border-accent transition-all duration-300"
        />
      </div>
      <Button
        type="submit"
        variant="primary"
        className="shrink-0 bg-accent text-white hover:bg-accent-deep"
        disabled={loading}
      >
        {loading ? "..." : dict.common.subscribe}
      </Button>
    </form>
  );
}
