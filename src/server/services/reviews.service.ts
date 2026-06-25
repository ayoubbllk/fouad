import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { productReviews } from "@/lib/db/schema";
import type { ProductReview, ProductReviewSummary } from "@/types/review";

function mapReview(row: typeof productReviews.$inferSelect): ProductReview {
  return {
    id: row.id,
    productId: row.productId,
    customerName: row.customerName,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.createdAt,
  };
}

export async function getApprovedReviewsForProduct(
  productId: string,
  limit = 20
): Promise<ProductReviewSummary> {
  const db = getDb();

  const rows = await db
    .select()
    .from(productReviews)
    .where(
      and(
        eq(productReviews.productId, productId),
        eq(productReviews.status, "approved")
      )
    )
    .orderBy(desc(productReviews.createdAt))
    .limit(limit);

  if (rows.length === 0) {
    return { averageRating: 0, totalCount: 0, reviews: [] };
  }

  const [stats] = await db
    .select({
      averageRating: sql<number>`ROUND(AVG(${productReviews.rating}), 1)`,
      totalCount: sql<number>`COUNT(*)`,
    })
    .from(productReviews)
    .where(
      and(
        eq(productReviews.productId, productId),
        eq(productReviews.status, "approved")
      )
    );

  return {
    averageRating: Number(stats?.averageRating ?? 0),
    totalCount: Number(stats?.totalCount ?? 0),
    reviews: rows.map(mapReview),
  };
}

export async function createProductReview(data: {
  productId: string;
  customerName: string;
  rating: number;
  comment?: string;
  locale: string;
}) {
  const db = getDb();
  const id = crypto.randomUUID();

  await db.insert(productReviews).values({
    id,
    productId: data.productId,
    customerName: data.customerName,
    rating: data.rating,
    comment: data.comment?.trim() || null,
    status: "pending",
    locale: data.locale,
    createdAt: new Date().toISOString(),
  });

  return { id };
}

export async function getAllReviews(status?: string) {
  const db = getDb();

  const rows = status
    ? await db
        .select()
        .from(productReviews)
        .where(eq(productReviews.status, status))
        .orderBy(desc(productReviews.createdAt))
    : await db
        .select()
        .from(productReviews)
        .orderBy(desc(productReviews.createdAt));

  return rows.map((row) => ({
    ...mapReview(row),
    status: row.status,
    locale: row.locale,
  }));
}

export async function updateReviewStatus(id: string, status: string) {
  const db = getDb();
  await db
    .update(productReviews)
    .set({ status })
    .where(eq(productReviews.id, id));
}

export async function deleteReview(id: string) {
  const db = getDb();
  await db.delete(productReviews).where(eq(productReviews.id, id));
}
