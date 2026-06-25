import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { kits, KitRow } from "@/lib/db/schema";
import { kitTranslationsAr } from "@/data/product-translations";
import type { Locale } from "@/i18n/config";
import type { Kit, KitAdmin } from "@/types/kit";

function rowToKit(row: KitRow, locale: Locale = "fr"): Kit {
  const tr = locale === "ar" ? kitTranslationsAr[row.id] : undefined;
  const name =
    locale === "ar" ? row.nameAr ?? tr?.nameAr ?? row.nameFr : row.nameFr;
  const badge =
    locale === "ar" ? row.badgeAr ?? tr?.badgeAr ?? row.badgeFr : row.badgeFr;

  return {
    id: row.id,
    name,
    badge,
    price: row.price,
    items: JSON.parse(row.items) as string[],
    image: row.image,
  };
}

export function rowToKitAdmin(row: KitRow): KitAdmin {
  return {
    id: row.id,
    nameFr: row.nameFr,
    nameAr: row.nameAr,
    badgeFr: row.badgeFr,
    badgeAr: row.badgeAr,
    price: row.price,
    items: JSON.parse(row.items) as string[],
    image: row.image,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function getAllKits(locale: Locale = "fr") {
  const db = getDb();
  const rows = await db.select().from(kits).orderBy(desc(kits.createdAt));
  return rows.map((row) => rowToKit(row, locale));
}

export async function getAllKitsAdmin() {
  const db = getDb();
  const rows = await db.select().from(kits).orderBy(desc(kits.createdAt));
  return rows.map(rowToKitAdmin);
}

export async function getKitRow(id: string) {
  const db = getDb();
  const rows = await db.select().from(kits).where(eq(kits.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function createKit(data: {
  id: string;
  nameFr: string;
  nameAr?: string;
  badgeFr: string;
  badgeAr?: string;
  price: number;
  items: string[];
  image: string;
}) {
  const db = getDb();
  const now = new Date().toISOString();

  await db.insert(kits).values({
    id: data.id,
    nameFr: data.nameFr,
    nameAr: data.nameAr ?? null,
    badgeFr: data.badgeFr,
    badgeAr: data.badgeAr ?? null,
    price: data.price,
    items: JSON.stringify(data.items),
    image: data.image,
    createdAt: now,
    updatedAt: now,
  });

  return getKitRow(data.id);
}

export async function updateKit(
  id: string,
  data: Partial<{
    nameFr: string;
    nameAr: string;
    badgeFr: string;
    badgeAr: string;
    price: number;
    items: string[];
    image: string;
  }>
) {
  const db = getDb();
  const existing = await getKitRow(id);
  if (!existing) return null;

  const updates: Record<string, unknown> = { updatedAt: new Date().toISOString() };
  if (data.nameFr !== undefined) updates.nameFr = data.nameFr;
  if (data.nameAr !== undefined) updates.nameAr = data.nameAr;
  if (data.badgeFr !== undefined) updates.badgeFr = data.badgeFr;
  if (data.badgeAr !== undefined) updates.badgeAr = data.badgeAr;
  if (data.price !== undefined) updates.price = data.price;
  if (data.items !== undefined) updates.items = JSON.stringify(data.items);
  if (data.image !== undefined) updates.image = data.image;

  await db.update(kits).set(updates).where(eq(kits.id, id));
  return getKitRow(id);
}

export async function deleteKit(id: string) {
  const db = getDb();
  await db.delete(kits).where(eq(kits.id, id));
}
