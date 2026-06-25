import { products } from "@/data/products";
import { Product } from "@/types/product";

/** Suggestions prédictives optimisées pour les recherches techniques (fréquences, normes…) */
export const searchSuggestions = [
  { label: "125 kHz", query: "125 khz", type: "frequency" as const },
  { label: "13,56 MHz", query: "13.56 mhz", type: "frequency" as const },
  { label: "MIFARE", query: "mifare", type: "technology" as const },
  { label: "EM4100", query: "em4100", type: "technology" as const },
  { label: "Serrure 12V", query: "serrure 12v", type: "product" as const },
  { label: "Digicode IP65", query: "digicode ip65", type: "product" as const },
  { label: "Ventouse", query: "ventouse", type: "category" as const },
  { label: "Alimentation 2A", query: "alimentation 2a", type: "product" as const },
];

const frequencyAliases: Record<string, string[]> = {
  "125": ["125", "125khz", "125 khz", "125 khz", "basse fréquence", "em4100", "hid"],
  "13.56": ["13.56", "13,56", "1356", "mhz", "mifare", "nfc", "haute fréquence"],
};

function normalizeQuery(q: string): string {
  return q.toLowerCase().replace(/,/g, ".").replace(/\s+/g, " ").trim();
}

function matchesFrequency(product: Product, query: string): boolean {
  const nq = normalizeQuery(query);
  if (product.frequency) {
    const freq = product.frequency.toLowerCase();
    if (nq.includes("125") && freq.includes("125")) return true;
    if ((nq.includes("13") || nq.includes("mhz") || nq.includes("mifare") || nq.includes("nfc")) && freq.includes("13")) return true;
  }
  for (const [, aliases] of Object.entries(frequencyAliases)) {
    if (aliases.some((a) => nq.includes(a))) {
      if (product.hasRfidSelector) return true;
      if (product.specs.frequency?.toLowerCase().includes("125") && nq.includes("125")) return true;
      if (product.specs.frequency?.toLowerCase().includes("13") && (nq.includes("13") || nq.includes("mifare"))) return true;
      if (product.description.toLowerCase().includes("125") && nq.includes("125")) return true;
      if (product.description.toLowerCase().includes("13,56") && nq.includes("13")) return true;
    }
  }
  return false;
}

export function searchProducts(query: string): Product[] {
  const nq = normalizeQuery(query);
  if (!nq) return [];

  return products.filter((p) => {
    if (matchesFrequency(p, nq)) return true;
    return (
      p.name.toLowerCase().includes(nq) ||
      p.category.toLowerCase().includes(nq) ||
      p.description.toLowerCase().includes(nq) ||
      p.compatibility.some((c) => c.toLowerCase().includes(nq)) ||
      Object.values(p.specs).some((v) => v?.toLowerCase().includes(nq))
    );
  });
}

export function getMatchingSuggestions(query: string) {
  const nq = normalizeQuery(query);
  if (!nq) return searchSuggestions.slice(0, 5);
  return searchSuggestions.filter(
    (s) =>
      s.label.toLowerCase().includes(nq) ||
      s.query.toLowerCase().includes(nq) ||
      nq.includes(s.query.split(" ")[0])
  );
}
