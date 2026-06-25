import { eq, desc, like, or } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { products, ProductRow } from "@/lib/db/schema";
import { getProductTranslationAr } from "@/data/product-translations";
import type { Locale } from "@/i18n/config";
import type { Product, ProductCategory } from "@/types/product";

function rowToProduct(row: ProductRow, locale: Locale = "fr"): Product {
  const tr = locale === "ar" ? getProductTranslationAr(row.id) : undefined;
  return {
    id: row.id,
    name:
      locale === "ar"
        ? row.nameAr ?? tr?.nameAr ?? row.nameFr
        : row.nameFr,
    price: row.price,
    category: row.category as ProductCategory,
    frequency: row.frequency as Product["frequency"],
    hasRfidSelector: row.hasRfidSelector ?? false,
    images: JSON.parse(row.images) as string[],
    stock: row.isInStock && row.stockQuantity > 0,
    description:
      locale === "ar"
        ? row.descriptionAr ?? tr?.descriptionAr ?? row.descriptionFr
        : row.descriptionFr,
    specs: JSON.parse(row.specs),
    compatibility: JSON.parse(row.compatibility) as string[],
    kitCompatible: JSON.parse(row.kitCompatible),
    isNew: row.isNew ?? false,
    videos: JSON.parse(row.videos ?? "[]") as string[],
    tutorialYoutubeUrl: row.tutorialYoutubeUrl ?? undefined,
  };
}

export async function getAllProductIds(): Promise<string[]> {
  const db = getDb();
  const rows = await db.select({ id: products.id }).from(products);
  return rows.map((r) => r.id);
}

export async function getAllProducts(
  locale: Locale = "fr",
  category?: string
) {
  const db = getDb();
  let rows: ProductRow[];

  if (category && category !== "all") {
    rows = await db
      .select()
      .from(products)
      .where(eq(products.category, category))
      .orderBy(desc(products.createdAt));
  } else {
    rows = await db
      .select()
      .from(products)
      .orderBy(desc(products.createdAt));
  }

  return rows.map((r) => rowToProduct(r, locale));
}

export async function getProductById(id: string, locale: Locale = "fr") {
  const db = getDb();
  const rows = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  if (!rows[0]) return null;
  return rowToProduct(rows[0], locale);
}

export async function getProductRow(id: string) {
  const db = getDb();
  const rows = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  return rows[0] ?? null;
}

export async function createProduct(data: {
  id: string;
  nameFr: string;
  nameAr?: string;
  price: number;
  category: string;
  frequency?: string;
  hasRfidSelector?: boolean;
  images: string[];
  videos?: string[];
  tutorialYoutubeUrl?: string;
  stockQuantity: number;
  descriptionFr: string;
  descriptionAr?: string;
  specs?: Record<string, string>;
  compatibility?: string[];
  isNew?: boolean;
}) {
  const db = getDb();
  const now = new Date().toISOString();
  const isInStock = data.stockQuantity > 0;

  await db.insert(products).values({
    id: data.id,
    nameFr: data.nameFr,
    nameAr: data.nameAr ?? null,
    price: data.price,
    category: data.category,
    frequency: data.frequency ?? null,
    hasRfidSelector: data.hasRfidSelector ?? false,
    images: JSON.stringify(data.images),
    videos: JSON.stringify(data.videos ?? []),
    tutorialYoutubeUrl: data.tutorialYoutubeUrl ?? null,
    stockQuantity: data.stockQuantity,
    isInStock,
    descriptionFr: data.descriptionFr,
    descriptionAr: data.descriptionAr ?? null,
    specs: JSON.stringify(data.specs ?? {}),
    compatibility: JSON.stringify(data.compatibility ?? []),
    kitCompatible: "[]",
    isNew: data.isNew ?? false,
    createdAt: now,
    updatedAt: now,
  });

  return getProductById(data.id);
}

export async function updateProduct(
  id: string,
  data: Partial<{
    nameFr: string;
    nameAr: string;
    price: number;
    category: string;
    frequency: string;
    hasRfidSelector: boolean;
    images: string[];
    videos: string[];
    tutorialYoutubeUrl: string;
    stockQuantity: number;
    descriptionFr: string;
    descriptionAr: string;
    specs: Record<string, string>;
    compatibility: string[];
    isNew: boolean;
  }>
) {
  const db = getDb();
  const existing = await getProductRow(id);
  if (!existing) return null;

  const updates: Record<string, unknown> = { updatedAt: new Date().toISOString() };

  if (data.nameFr !== undefined) updates.nameFr = data.nameFr;
  if (data.nameAr !== undefined) updates.nameAr = data.nameAr;
  if (data.price !== undefined) updates.price = data.price;
  if (data.category !== undefined) updates.category = data.category;
  if (data.frequency !== undefined) updates.frequency = data.frequency;
  if (data.hasRfidSelector !== undefined)
    updates.hasRfidSelector = data.hasRfidSelector;
  if (data.images !== undefined) updates.images = JSON.stringify(data.images);
  if (data.videos !== undefined) updates.videos = JSON.stringify(data.videos);
  if (data.tutorialYoutubeUrl !== undefined)
    updates.tutorialYoutubeUrl = data.tutorialYoutubeUrl || null;
  if (data.stockQuantity !== undefined) {
    updates.stockQuantity = data.stockQuantity;
    updates.isInStock = data.stockQuantity > 0;
  }
  if (data.descriptionFr !== undefined) updates.descriptionFr = data.descriptionFr;
  if (data.descriptionAr !== undefined) updates.descriptionAr = data.descriptionAr;
  if (data.specs !== undefined) updates.specs = JSON.stringify(data.specs);
  if (data.compatibility !== undefined)
    updates.compatibility = JSON.stringify(data.compatibility);
  if (data.isNew !== undefined) updates.isNew = data.isNew;

  await db.update(products).set(updates).where(eq(products.id, id));
  return getProductById(id);
}

export async function deleteProduct(id: string) {
  const db = getDb();
  await db.delete(products).where(eq(products.id, id));
}

export async function searchProducts(query: string, locale: Locale = "fr") {
  const db = getDb();
  const pattern = `%${query}%`;
  const rows = await db
    .select()
    .from(products)
    .where(
      or(
        like(products.nameFr, pattern),
        like(products.nameAr, pattern),
        like(products.descriptionFr, pattern)
      )
    )
    .limit(20);

  return rows.map((r) => rowToProduct(r, locale));
}

export function rowToProductAdmin(row: ProductRow) {
  return {
    id: row.id,
    nameFr: row.nameFr,
    nameAr: row.nameAr,
    price: row.price,
    category: row.category,
    frequency: row.frequency,
    hasRfidSelector: row.hasRfidSelector,
    images: JSON.parse(row.images),
    videos: JSON.parse(row.videos ?? "[]"),
    tutorialYoutubeUrl: row.tutorialYoutubeUrl,
    stockQuantity: row.stockQuantity,
    isInStock: row.isInStock,
    descriptionFr: row.descriptionFr,
    descriptionAr: row.descriptionAr,
    specs: JSON.parse(row.specs),
    compatibility: JSON.parse(row.compatibility),
    kitCompatible: JSON.parse(row.kitCompatible),
    isNew: row.isNew,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function getAllProductsAdmin() {
  const db = getDb();
  const rows = await db
    .select()
    .from(products)
    .orderBy(desc(products.createdAt));
  return rows.map(rowToProductAdmin);
}
