"use client";

import { useLocale, useT } from "@/context/LocaleContext";
import { buildProductWhatsAppMessage, getWhatsAppUrl } from "@/lib/contact";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/product";
import { MessageCircle } from "lucide-react";

interface ProductWhatsAppButtonProps {
  product: Product;
  fullWidth?: boolean;
  size?: "default" | "compact";
}

export default function ProductWhatsAppButton({
  product,
  fullWidth = true,
  size = "default",
}: ProductWhatsAppButtonProps) {
  const dict = useT();
  const { locale } = useLocale();
  const price = formatPrice(product.price, locale);
  const message = buildProductWhatsAppMessage(product.name, price, locale);
  const href = getWhatsAppUrl(message);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] text-white font-display font-semibold hover:opacity-90 transition-opacity ${
        fullWidth ? "w-full" : ""
      } ${size === "compact" ? "h-11 text-sm px-4" : "h-12 text-sm px-6"}`}
    >
      <MessageCircle className="w-5 h-5" />
      {dict.productDetail.whatsappCta}
    </a>
  );
}
