import { renameSync, unlinkSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "uploads", "products");

const mapping = {
  "WhatsApp Image 2026-06-17 at 1.16.05 PM.jpeg": "robisan-crypto-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.11 PM (2).jpeg": "robisan-crypto-2.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.06 PM.jpeg": "bracelets-rfid-silicone-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.07 PM.jpeg": "portecles-rfid-125khz-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.08 PM.jpeg": "module-rfid-an505-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.11 PM.jpeg": "lecteur-h1x-em-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.12 PM.jpeg": "alim-mactech-hwp-lck5-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.06 PM (1).jpeg": "serrure-robisan-558-ms-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.12 PM (4).jpeg": "serrure-robisan-558-ms-2.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.06 PM (2).jpeg": "verrou-dhi-asf802-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.06 PM (3).jpeg": "electroaimant-dahua-asf280a-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.06 PM (4).jpeg": "badge-rfid-personnalise-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.07 PM (1).jpeg": "lecteur-ecm-ic-1.jpg",
  "WhatsApp Image 2026-06-17 at 5.20.15 PM.jpeg": "lecteur-ecm-ic-2.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.07 PM (2).jpeg": "alim-backup-controle-acces-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.07 PM (3).jpeg": "alim-zs-acs80-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.08 PM (1).jpeg": "alim-mactech-12v5a-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.11 PM (1).jpeg": "digicode-zkteco-noir-1.jpg",
  "WhatsApp Image 2026-06-17 at 5.20.06 PM.jpeg": "digicode-zkteco-noir-2.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.11 PM (3).jpeg": "bouton-sortie-no-touch-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.11 PM (4).jpeg": "bouton-sortie-mt-int03-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.11 PM (5).jpeg": "collection-accessoires-rfid-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.12 PM (1).jpeg": "digicode-zkteco-argent-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.12 PM (2).jpeg": "electroaimant-zkteco-2.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.12 PM (3).jpeg": "electroaimant-zkteco-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.18.03 PM (2).jpeg": "electroaimant-zkteco-3.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.12 PM (5).jpeg": "serrure-smtop-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.12 PM (6).jpeg": "etiquettes-mifare-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.16.12 PM (7).jpeg": "kit-rfid-module-complet-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.17.47 PM.jpeg": "portecles-uid-1356mhz-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.17.57 PM.jpeg": "serrure-digilock-x5-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.17.57 PM (1).jpeg": "ferme-porte-smtop-85kg-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.18.03 PM.jpeg": "lecteur-rfid-circulaire-1.jpg",
  "WhatsApp Image 2026-06-17 at 1.18.03 PM (1).jpeg": "capteur-infrarouge-alu-1.jpg",
  "WhatsApp Image 2026-06-17 at 5.19.40 PM.jpeg": "passage-cable-porte-1.jpg",
  "WhatsApp Image 2026-06-17 at 5.19.41 PM.jpeg": "electroaimant-robisan-ve320-1.jpg",
  "WhatsApp Image 2026-06-17 at 5.19.41 PM (1).jpeg": "ferme-porte-robisan-dc120-1.jpg",
};

const toDelete = [
  "1781597421175-69a8a2d0.jpg",
  "1781597643868-66a67a20.jpg",
  "1781597660915-c37add6a.png",
  "1781597680991-695eca24.jpg",
];

for (const [oldName, newName] of Object.entries(mapping)) {
  const from = join(dir, oldName);
  const to = join(dir, newName);
  if (!existsSync(from)) {
    console.warn(`Skip (missing): ${oldName}`);
    continue;
  }
  renameSync(from, to);
  console.log(`✓ ${newName}`);
}

for (const file of toDelete) {
  const path = join(dir, file);
  if (existsSync(path)) {
    unlinkSync(path);
    console.log(`✗ deleted ${file}`);
  }
}

console.log("Done.");
