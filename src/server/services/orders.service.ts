import { eq, desc } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  orders,
  orderItems,
  accountingEntries,
} from "@/lib/db/schema";
import { getProductRow } from "./products.service";
import { deductStock, addStock } from "./stock.service";
import { createRevenueEntry } from "./accounting.service";

function generateOrderNumber() {
  const date = new Date();
  const y = date.getFullYear().toString().slice(-2);
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const rand = Math.floor(Math.random() * 9000 + 1000);
  return `HT-${y}${m}${d}-${rand}`;
}

export type OrderItemInput = {
  productId: string;
  quantity: number;
  fromKit?: boolean;
  frequency?: string;
};

export type CreateOrderInput = {
  customerName: string;
  phone: string;
  email: string;
  city: string;
  notes?: string;
  locale: string;
  items: OrderItemInput[];
};

export async function createOrder(input: CreateOrderInput) {
  const db = getDb();
  const orderId = crypto.randomUUID();
  const now = new Date().toISOString();
  const orderNumber = generateOrderNumber();

  const lineItems: {
    id: string;
    orderId: string;
    productId: string;
    productName: string;
    unitPrice: number;
    quantity: number;
    fromKit: boolean;
    frequency: string | null;
    subtotal: number;
  }[] = [];

  let subtotal = 0;

  for (const item of input.items) {
    const product = await getProductRow(item.productId);
    if (!product) {
      throw new Error(`Produit introuvable: ${item.productId}`);
    }
    if (!product.isInStock || product.stockQuantity < item.quantity) {
      throw new Error(`Stock insuffisant pour: ${product.nameFr}`);
    }

    const lineSubtotal = product.price * item.quantity;
    subtotal += lineSubtotal;

    lineItems.push({
      id: crypto.randomUUID(),
      orderId,
      productId: product.id,
      productName: product.nameFr,
      unitPrice: product.price,
      quantity: item.quantity,
      fromKit: item.fromKit ?? false,
      frequency: item.frequency ?? null,
      subtotal: lineSubtotal,
    });
  }

  await db.insert(orders).values({
    id: orderId,
    orderNumber,
    customerName: input.customerName,
    phone: input.phone,
    email: input.email,
    city: input.city,
    notes: input.notes ?? null,
    status: "pending",
    subtotal,
    total: subtotal,
    locale: input.locale,
    createdAt: now,
    updatedAt: now,
  });

  for (const line of lineItems) {
    await db.insert(orderItems).values(line);
    await deductStock(
      line.productId,
      line.quantity,
      "order",
      orderNumber,
      `Commande ${orderNumber}`
    );
  }

  await createRevenueEntry({
    amount: subtotal,
    description: `Commande ${orderNumber} — ${input.customerName}`,
    orderId,
    reference: orderNumber,
    entryDate: now.split("T")[0],
  });

  return getOrderById(orderId);
}

export async function getOrderById(id: string) {
  const db = getDb();
  const orderRows = await db
    .select()
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);

  if (!orderRows[0]) return null;

  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, id));

  return { ...orderRows[0], items };
}

export async function getAllOrders(status?: string) {
  const db = getDb();
  let orderRows;

  if (status) {
    orderRows = await db
      .select()
      .from(orders)
      .where(eq(orders.status, status))
      .orderBy(desc(orders.createdAt));
  } else {
    orderRows = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt));
  }

  const result = [];
  for (const order of orderRows) {
    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));
    result.push({ ...order, items });
  }

  return result;
}

export async function updateOrder(
  id: string,
  data: Partial<{
    customerName: string;
    phone: string;
    email: string;
    city: string;
    notes: string;
    locale: string;
    status: string;
  }>
) {
  const db = getDb();
  const now = new Date().toISOString();
  const existing = await getOrderById(id);
  if (!existing) return null;

  const updates: Record<string, unknown> = { updatedAt: now };
  if (data.customerName !== undefined) updates.customerName = data.customerName;
  if (data.phone !== undefined) updates.phone = data.phone;
  if (data.email !== undefined) updates.email = data.email;
  if (data.city !== undefined) updates.city = data.city;
  if (data.notes !== undefined) updates.notes = data.notes;
  if (data.locale !== undefined) updates.locale = data.locale;

  if (data.status !== undefined && data.status !== existing.status) {
    updates.status = data.status;
    if (data.status === "cancelled" && existing.status !== "cancelled") {
      for (const item of existing.items) {
        await addStock(
          item.productId,
          item.quantity,
          `Annulation commande ${existing.orderNumber}`
        );
      }
      await createRevenueEntry({
        type: "refund",
        amount: existing.total,
        description: `Remboursement commande ${existing.orderNumber}`,
        orderId: id,
        reference: existing.orderNumber,
        entryDate: now.split("T")[0],
        category: "Remboursements",
      });
    }
  }

  await db.update(orders).set(updates).where(eq(orders.id, id));
  return getOrderById(id);
}

export async function deleteOrder(id: string) {
  const db = getDb();
  const order = await getOrderById(id);
  if (!order) return false;

  if (order.status !== "cancelled") {
    for (const item of order.items) {
      await addStock(
        item.productId,
        item.quantity,
        `Suppression commande ${order.orderNumber}`
      );
    }
  }

  await db.delete(orderItems).where(eq(orderItems.orderId, id));
  await db.delete(accountingEntries).where(eq(accountingEntries.orderId, id));
  await db.delete(orders).where(eq(orders.id, id));
  return true;
}

export async function updateOrderStatus(id: string, status: string) {
  return updateOrder(id, { status });
}

export async function getOrderStats() {
  const db = getDb();
  const allOrders = await db.select().from(orders);

  const stats = {
    total: allOrders.length,
    pending: allOrders.filter((o) => o.status === "pending").length,
    confirmed: allOrders.filter((o) => o.status === "confirmed").length,
    processing: allOrders.filter((o) => o.status === "processing").length,
    shipped: allOrders.filter((o) => o.status === "shipped").length,
    delivered: allOrders.filter((o) => o.status === "delivered").length,
    cancelled: allOrders.filter((o) => o.status === "cancelled").length,
    revenue: allOrders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + o.total, 0),
  };

  return stats;
}
