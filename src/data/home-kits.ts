import { preconfiguredKits } from "@/data/products";
import type { Dictionary } from "@/i18n/dictionaries/fr";

export function getHomeKits(dict: Dictionary) {
  const kitTexts = dict.home.sections.kits.items;

  return preconfiguredKits.map((kit) => {
    const text = kitTexts.find((item) => item.id === kit.id);
    return {
      ...kit,
      name: text?.name ?? kit.name,
      badge: text?.badge ?? kit.badge,
    };
  });
}
