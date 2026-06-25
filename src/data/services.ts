import {
  ClipboardList,
  Cpu,
  Headphones,
  LucideIcon,
  Settings,
  Wrench,
} from "lucide-react";

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  features: string[];
}

export const services: Service[] = [
  {
    id: "etude-projet",
    title: "Études de projet",
    description:
      "Analyse de vos plans, relevé de contraintes et proposition technique adaptée à votre bâtiment.",
    icon: ClipboardList,
    features: [
      "Audit sur site ou à distance",
      "Schéma de câblage simplifié",
      "Liste de matériel chiffrée",
      "Délais et phasage d'installation",
    ],
  },
  {
    id: "configuration-centrale",
    title: "Configuration de centrales d'accès",
    description:
      "Paramétrage sur-mesure de vos centrales de contrôle d'accès : utilisateurs, plages horaires, anti-passback.",
    icon: Cpu,
    features: [
      "Import/export de badges",
      "Gestion multi-sites",
      "Intégration vidéosurveillance",
      "Formation administrateur incluse",
    ],
  },
  {
    id: "assistance-pose",
    title: "Assistance à la pose",
    description:
      "Accompagnement technique pour installateurs et électriciens : hotline dédiée et validation de schémas.",
    icon: Wrench,
    features: [
      "Support téléphonique prioritaire",
      "Validation de câblage avant mise sous tension",
      "Dépannage à distance",
      "Documentation technique détaillée",
    ],
  },
  {
    id: "maintenance",
    title: "Maintenance & SAV",
    description:
      "Contrats de maintenance préventive et intervention rapide pour garantir la continuité de vos accès.",
    icon: Settings,
    features: [
      "Visite annuelle programmée",
      "Stock de pièces détachées",
      "Intervention sous 48h",
      "Rapport d'intervention",
    ],
  },
  {
    id: "formation",
    title: "Formation installateurs",
    description:
      "Sessions pratiques sur le dimensionnement, le câblage et la configuration des systèmes RFID.",
    icon: Headphones,
    features: [
      "Ateliers en showroom",
      "Modules e-learning",
      "Certificat de compétence",
      "Mise à jour technologique annuelle",
    ],
  },
];
