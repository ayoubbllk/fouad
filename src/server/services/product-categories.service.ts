import { asc, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { productCategories, products, ProductCategoryRow } from "@/lib/db/schema";
import type { Locale } from "@/i18n/config";

export interface ProductCategory {
  id: string;
  label: string;
  image: string;
  sortOrder: number;
}

export interface ProductCategoryAdmin extends ProductCategory {
  labelFr: string;
  labelAr: string | null;
  isActive: boolean;
  productCount: number;
  createdAt: string;
  updatedAt: string;
}

function rowToPublic(row: ProductCategoryRow, locale: Locale): ProductCategory {
  return {
    id: row.id,
    label: locale === "ar" && row.labelAr ? row.labelAr : row.labelFr,
    image: row.image,
    sortOrder: row.sortOrder,
  };
}

async function getProductCount(categoryId: string) {
  const db = getDb();
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(products)
    .where(eq(products.category, categoryId));
  return result[0]?.count ?? 0;
}

function rowToAdmin(
  row: ProductCategoryRow,
  productCount: number
): ProductCategoryAdmin {
  return {
    id: row.id,
    label: row.labelFr,
    labelFr: row.labelFr,
    labelAr: row.labelAr,
    image: row.image,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
    productCount,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function getActiveProductCategories(locale: Locale = "fr") {
  const db = getDb();
  const rows = await db
    .select()
    .from(productCategories)
    .where(eq(productCategories.isActive, true))
    .orderBy(asc(productCategories.sortOrder));

  return rows.map((row) => rowToPublic(row, locale));
}

export async function getAllProductCategoriesAdmin() {
  const db = getDb();
  const rows = await db
    .select()
    .from(productCategories)
    .orderBy(asc(productCategories.sortOrder));

  const result: ProductCategoryAdmin[] = [];
  for (const row of rows) {
    const count = await getProductCount(row.id);
    result.push(rowToAdmin(row, count));
  }
  return result;
}

export async function getProductCategoryById(id: string) {
  const db = getDb();
  const rows = await db
    .select()
    .from(productCategories)
    .where(eq(productCategories.id, id))
    .limit(1);

  if (!rows[0]) return null;
  const count = await getProductCount(id);
  return rowToAdmin(rows[0], count);
}

export async function createProductCategory(data: {
  id: string;
  labelFr: string;
  labelAr?: string;
  image: string;
  sortOrder?: number;
  isActive?: boolean;
}) {
  const db = getDb();
  const now = new Date().toISOString();

  await db.insert(productCategories).values({
    id: data.id,
    labelFr: data.labelFr,
    labelAr: data.labelAr ?? null,
    image: data.image,
    sortOrder: data.sortOrder ?? 0,
    isActive: data.isActive ?? true,
    createdAt: now,
    updatedAt: now,
  });

  return getProductCategoryById(data.id);
}

export async function updateProductCategory(
  id: string,
  data: Partial<{
    labelFr: string;
    labelAr: string;
    image: string;
    sortOrder: number;
    isActive: boolean;
  }>
) {
  const existing = await getProductCategoryById(id);
  if (!existing) return null;

  const db = getDb();
  await db
    .update(productCategories)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(productCategories.id, id));

  return getProductCategoryById(id);
}

export async function deleteProductCategory(id: string) {
  const count = await getProductCount(id);
  if (count > 0) {
    throw new Error(
      `Impossible de supprimer : ${count} produit(s) utilisent cette catégorie`
    );
  }

  const db = getDb();
  await db.delete(productCategories).where(eq(productCategories.id, id));
}
