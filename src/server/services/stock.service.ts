import { eq, desc } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { stockMovements, products } from "@/lib/db/schema";
import { getProductRow } from "./products.service";

export async function deductStock(
  productId: string,
  quantity: number,
  type: "order" | "out" = "order",
  reference?: string,
  notes?: string
) {
  const db = getDb();
  const product = await getProductRow(productId);
  if (!product) throw new Error("Produit introuvable");

  const previousQty = product.stockQuantity;
  const newQty = Math.max(0, previousQty - quantity);

  await db
    .update(products)
    .set({
      stockQuantity: newQty,
      isInStock: newQty > 0,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(products.id, productId));

  await db.insert(stockMovements).values({
    id: crypto.randomUUID(),
    productId,
    type,
    quantity: -quantity,
    previousQty,
    newQty,
    reference: reference ?? null,
    notes: notes ?? null,
    createdAt: new Date().toISOString(),
  });

  return { productId, previousQty, newQty };
}

export async function addStock(
  productId: string,
  quantity: number,
  notes?: string
) {
  const db = getDb();
  const product = await getProductRow(productId);
  if (!product) throw new Error("Produit introuvable");

  const previousQty = product.stockQuantity;
  const newQty = previousQty + quantity;

  await db
    .update(products)
    .set({
      stockQuantity: newQty,
      isInStock: true,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(products.id, productId));

  await db.insert(stockMovements).values({
    id: crypto.randomUUID(),
    productId,
    type: "in",
    quantity,
    previousQty,
    newQty,
    reference: null,
    notes: notes ?? null,
    createdAt: new Date().toISOString(),
  });

  return { productId, previousQty, newQty };
}

export async function adjustStock(
  productId: string,
  newQuantity: number,
  notes?: string
) {
  const db = getDb();
  const product = await getProductRow(productId);
  if (!product) throw new Error("Produit introuvable");

  const previousQty = product.stockQuantity;
  const diff = newQuantity - previousQty;

  await db
    .update(products)
    .set({
      stockQuantity: newQuantity,
      isInStock: newQuantity > 0,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(products.id, productId));

  await db.insert(stockMovements).values({
    id: crypto.randomUUID(),
    productId,
    type: "adjustment",
    quantity: diff,
    previousQty,
    newQty: newQuantity,
    reference: null,
    notes: notes ?? "Ajustement manuel",
    createdAt: new Date().toISOString(),
  });

  return { productId, previousQty, newQty: newQuantity };
}

export async function getStockMovements(productId?: string, limit = 50) {
  const db = getDb();

  if (productId) {
    return db
      .select()
      .from(stockMovements)
      .where(eq(stockMovements.productId, productId))
      .orderBy(desc(stockMovements.createdAt))
      .limit(limit);
  }

  return db
    .select()
    .from(stockMovements)
    .orderBy(desc(stockMovements.createdAt))
    .limit(limit);
}

export async function getStockOverview() {
  const db = getDb();
  const allProducts = await db.select().from(products);

  return {
    totalProducts: allProducts.length,
    inStock: allProducts.filter((p) => p.isInStock).length,
    outOfStock: allProducts.filter((p) => !p.isInStock).length,
    lowStock: allProducts.filter(
      (p) => p.isInStock && p.stockQuantity <= 5
    ).length,
    products: allProducts.map((p) => ({
      id: p.id,
      name: p.nameFr,
      stockQuantity: p.stockQuantity,
      isInStock: p.isInStock,
      price: p.price,
    })),
  };
}
