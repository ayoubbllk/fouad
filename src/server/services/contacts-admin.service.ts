import { eq, desc } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  contactMessages,
  quoteRequests,
  newsletterSubscribers,
} from "@/lib/db/schema";

export async function getAllContactMessages() {
  const db = getDb();
  return db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt));
}

export async function deleteContactMessage(id: string) {
  const db = getDb();
  await db.delete(contactMessages).where(eq(contactMessages.id, id));
}

export async function updateContactStatus(id: string, status: string) {
  const db = getDb();
  await db
    .update(contactMessages)
    .set({ status })
    .where(eq(contactMessages.id, id));
}

export async function getAllQuoteRequests() {
  const db = getDb();
  return db
    .select()
    .from(quoteRequests)
    .orderBy(desc(quoteRequests.createdAt));
}

export async function deleteQuoteRequest(id: string) {
  const db = getDb();
  await db.delete(quoteRequests).where(eq(quoteRequests.id, id));
}

export async function updateQuoteStatus(id: string, status: string) {
  const db = getDb();
  await db
    .update(quoteRequests)
    .set({ status })
    .where(eq(quoteRequests.id, id));
}

export async function getAllNewsletterSubscribers() {
  const db = getDb();
  return db
    .select()
    .from(newsletterSubscribers)
    .orderBy(desc(newsletterSubscribers.createdAt));
}

export async function deleteNewsletterSubscriber(id: string) {
  const db = getDb();
  await db
    .delete(newsletterSubscribers)
    .where(eq(newsletterSubscribers.id, id));
}
