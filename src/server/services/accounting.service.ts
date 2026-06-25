import { eq, desc, and, gte, lte } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { accountingEntries } from "@/lib/db/schema";

export async function createRevenueEntry(data: {
  amount: number;
  description: string;
  orderId?: string;
  reference?: string;
  entryDate: string;
  category?: string;
  type?: "revenue" | "expense" | "refund";
}) {
  const db = getDb();
  const id = crypto.randomUUID();

  await db.insert(accountingEntries).values({
    id,
    type: data.type ?? "revenue",
    category: data.category ?? "Ventes",
    description: data.description,
    amount: data.amount,
    orderId: data.orderId ?? null,
    reference: data.reference ?? null,
    entryDate: data.entryDate,
    createdAt: new Date().toISOString(),
  });

  return id;
}

export async function createEntry(data: {
  type: "revenue" | "expense" | "refund";
  category: string;
  description: string;
  amount: number;
  orderId?: string;
  reference?: string;
  entryDate: string;
}) {
  return createRevenueEntry(data);
}

export async function getAllEntries(filters?: {
  type?: string;
  from?: string;
  to?: string;
}) {
  const db = getDb();
  let rows;

  if (filters?.type && filters?.from && filters?.to) {
    rows = await db
      .select()
      .from(accountingEntries)
      .where(
        and(
          eq(accountingEntries.type, filters.type),
          gte(accountingEntries.entryDate, filters.from),
          lte(accountingEntries.entryDate, filters.to)
        )
      )
      .orderBy(desc(accountingEntries.entryDate));
  } else if (filters?.from && filters?.to) {
    rows = await db
      .select()
      .from(accountingEntries)
      .where(
        and(
          gte(accountingEntries.entryDate, filters.from),
          lte(accountingEntries.entryDate, filters.to)
        )
      )
      .orderBy(desc(accountingEntries.entryDate));
  } else if (filters?.type) {
    rows = await db
      .select()
      .from(accountingEntries)
      .where(eq(accountingEntries.type, filters.type))
      .orderBy(desc(accountingEntries.entryDate));
  } else {
    rows = await db
      .select()
      .from(accountingEntries)
      .orderBy(desc(accountingEntries.entryDate));
  }

  return rows;
}

export async function getAccountingSummary(from?: string, to?: string) {
  const entries = await getAllEntries({ from, to });

  const revenue = entries
    .filter((e) => e.type === "revenue")
    .reduce((sum, e) => sum + e.amount, 0);

  const expenses = entries
    .filter((e) => e.type === "expense")
    .reduce((sum, e) => sum + e.amount, 0);

  const refunds = entries
    .filter((e) => e.type === "refund")
    .reduce((sum, e) => sum + e.amount, 0);

  const netRevenue = revenue - refunds;
  const profit = netRevenue - expenses;

  const byCategory: Record<string, { revenue: number; expense: number }> = {};

  for (const entry of entries) {
    if (!byCategory[entry.category]) {
      byCategory[entry.category] = { revenue: 0, expense: 0 };
    }
    if (entry.type === "revenue") {
      byCategory[entry.category].revenue += entry.amount;
    } else if (entry.type === "expense") {
      byCategory[entry.category].expense += entry.amount;
    } else if (entry.type === "refund") {
      byCategory[entry.category].revenue -= entry.amount;
    }
  }

  return {
    revenue,
    expenses,
    refunds,
    netRevenue,
    profit,
    entryCount: entries.length,
    byCategory,
    recentEntries: entries.slice(0, 10),
  };
}

export async function updateEntry(
  id: string,
  data: Partial<{
    type: "revenue" | "expense" | "refund";
    category: string;
    description: string;
    amount: number;
    orderId: string;
    reference: string;
    entryDate: string;
  }>
) {
  const db = getDb();
  const updates: Record<string, unknown> = {};

  if (data.type !== undefined) updates.type = data.type;
  if (data.category !== undefined) updates.category = data.category;
  if (data.description !== undefined) updates.description = data.description;
  if (data.amount !== undefined) updates.amount = data.amount;
  if (data.orderId !== undefined) updates.orderId = data.orderId;
  if (data.reference !== undefined) updates.reference = data.reference;
  if (data.entryDate !== undefined) updates.entryDate = data.entryDate;

  await db
    .update(accountingEntries)
    .set(updates)
    .where(eq(accountingEntries.id, id));

  const rows = await db
    .select()
    .from(accountingEntries)
    .where(eq(accountingEntries.id, id))
    .limit(1);

  return rows[0] ?? null;
}

export async function getEntryById(id: string) {
  const db = getDb();
  const rows = await db
    .select()
    .from(accountingEntries)
    .where(eq(accountingEntries.id, id))
    .limit(1);
  return rows[0] ?? null;
}

export async function deleteEntry(id: string) {
  const db = getDb();
  await db.delete(accountingEntries).where(eq(accountingEntries.id, id));
}
