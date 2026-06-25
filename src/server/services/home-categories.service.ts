import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { homeCategories, HomeCategoryRow } from "@/lib/db/schema";
import type { Locale } from "@/i18n/config";

export interface HomeCategory {
  id: string;
  label: string;
  sub: string;
  href: string;
  image: string;
  icon: string;
  sortOrder: number;
}

export interface HomeCategoryAdmin extends HomeCategory {
  labelFr: string;
  labelAr: string | null;
  subFr: string;
  subAr: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

function rowToPublic(row: HomeCategoryRow, locale: Locale): HomeCategory {
  return {
    id: row.id,
    label:
      locale === "ar" && row.labelAr ? row.labelAr : row.labelFr,
    sub: locale === "ar" && row.subAr ? row.subAr : row.subFr,
    href: row.href,
    image: row.image,
    icon: row.icon,
    sortOrder: row.sortOrder,
  };
}

function rowToAdmin(row: HomeCategoryRow): HomeCategoryAdmin {
  return {
    id: row.id,
    label: row.labelFr,
    sub: row.subFr,
    href: row.href,
    image: row.image,
    icon: row.icon,
    sortOrder: row.sortOrder,
    labelFr: row.labelFr,
    labelAr: row.labelAr,
    subFr: row.subFr,
    subAr: row.subAr,
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function getActiveHomeCategories(locale: Locale = "fr") {
  const db = getDb();
  const rows = await db
    .select()
    .from(homeCategories)
    .where(eq(homeCategories.isActive, true))
    .orderBy(asc(homeCategories.sortOrder));

  return rows.map((row) => rowToPublic(row, locale));
}

export async function getAllHomeCategoriesAdmin() {
  const db = getDb();
  const rows = await db
    .select()
    .from(homeCategories)
    .orderBy(asc(homeCategories.sortOrder));

  return rows.map(rowToAdmin);
}

export async function getHomeCategoryById(id: string) {
  const db = getDb();
  const rows = await db
    .select()
    .from(homeCategories)
    .where(eq(homeCategories.id, id))
    .limit(1);

  return rows[0] ? rowToAdmin(rows[0]) : null;
}

export async function createHomeCategory(data: {
  id: string;
  labelFr: string;
  labelAr?: string;
  subFr: string;
  subAr?: string;
  href: string;
  image: string;
  icon?: string;
  sortOrder?: number;
  isActive?: boolean;
}) {
  const db = getDb();
  const now = new Date().toISOString();

  await db.insert(homeCategories).values({
    id: data.id,
    labelFr: data.labelFr,
    labelAr: data.labelAr ?? null,
    subFr: data.subFr,
    subAr: data.subAr ?? null,
    href: data.href,
    image: data.image,
    icon: data.icon ?? "Grid3x3",
    sortOrder: data.sortOrder ?? 0,
    isActive: data.isActive ?? true,
    createdAt: now,
    updatedAt: now,
  });

  return getHomeCategoryById(data.id);
}

export async function updateHomeCategory(
  id: string,
  data: Partial<{
    labelFr: string;
    labelAr: string;
    subFr: string;
    subAr: string;
    href: string;
    image: string;
    icon: string;
    sortOrder: number;
    isActive: boolean;
  }>
) {
  const db = getDb();
  const existing = await getHomeCategoryById(id);
  if (!existing) return null;

  await db
    .update(homeCategories)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(homeCategories.id, id));

  return getHomeCategoryById(id);
}

export async function deleteHomeCategory(id: string) {
  const db = getDb();
  await db.delete(homeCategories).where(eq(homeCategories.id, id));
}
