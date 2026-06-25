import {
  Battery,
  Cpu,
  CreditCard,
  DoorOpen,
  Fingerprint,
  Grid3x3,
  KeyRound,
  Layers,
  Lock,
  Package,
  Shield,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { HomeCategoryId } from "@/data/home-media";

export const HOME_CATEGORY_ICONS: Record<HomeCategoryId, LucideIcon> = {
  badges: Fingerprint,
  digicodes: Grid3x3,
  locks: DoorOpen,
  access: Shield,
  power: Battery,
  controls: Zap,
};

export const CATEGORY_ICON_OPTIONS = [
  { value: "Fingerprint", label: "Empreinte / Badge" },
  { value: "Grid3x3", label: "Grille / Digicode" },
  { value: "DoorOpen", label: "Porte" },
  { value: "Shield", label: "Bouclier / Accès" },
  { value: "Battery", label: "Batterie / Alimentation" },
  { value: "Zap", label: "Éclair / Commande" },
  { value: "Lock", label: "Cadenas" },
  { value: "KeyRound", label: "Clé" },
  { value: "Package", label: "Colis" },
  { value: "Layers", label: "Couches" },
  { value: "Cpu", label: "Processeur" },
  { value: "CreditCard", label: "Carte" },
] as const;

const ICON_MAP: Record<string, LucideIcon> = {
  Fingerprint,
  Grid3x3,
  DoorOpen,
  Shield,
  Battery,
  Zap,
  Lock,
  KeyRound,
  Package,
  Layers,
  Cpu,
  CreditCard,
};

export function getHomeCategoryIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? Grid3x3;
}

export const HOME_WHY_ICONS: Record<string, LucideIcon> = {
  compat: Cpu,
  robust: Shield,
  support: CreditCard,
};