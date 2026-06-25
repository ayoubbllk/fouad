import { ORG } from "@/lib/seo/config";

export function getWhatsAppUrl(message: string): string {
  const phone = ORG.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppMessage(
  productName: string,
  price: string,
  locale: "fr" | "ar"
): string {
  if (locale === "ar") {
    return `السلام عليكم، أريد طلب: ${productName} — ${price}. هل المنتج متوفر؟`;
  }
  return `Bonjour, je souhaite commander : ${productName} — ${price}. Est-ce disponible ?`;
}
