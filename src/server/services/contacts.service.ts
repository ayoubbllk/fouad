import { getDb } from "@/lib/db";
import {
  contactMessages,
  quoteRequests,
  newsletterSubscribers,
} from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function createContactMessage(data: {
  name: string;
  email: string;
  phone?: string;
  projectType: string;
  message: string;
}) {
  const db = getDb();
  const id = crypto.randomUUID();

  await db.insert(contactMessages).values({
    id,
    name: data.name,
    email: data.email,
    phone: data.phone ?? null,
    projectType: data.projectType,
    message: data.message,
    status: "new",
    createdAt: new Date().toISOString(),
  });

  return { id };
}

export async function createQuoteRequest(data: {
  company: string;
  email: string;
  service: string;
  details: string;
}) {
  const db = getDb();
  const id = crypto.randomUUID();

  await db.insert(quoteRequests).values({
    id,
    company: data.company,
    email: data.email,
    service: data.service,
    details: data.details,
    status: "new",
    createdAt: new Date().toISOString(),
  });

  return { id };
}

export async function subscribeNewsletter(data: {
  email: string;
  locale?: string;
}) {
  const db = getDb();
  const existing = await db
    .select()
    .from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.email, data.email))
    .limit(1);

  if (existing[0]) {
    return { id: existing[0].id, alreadySubscribed: true };
  }

  const id = crypto.randomUUID();
  await db.insert(newsletterSubscribers).values({
    id,
    email: data.email,
    locale: data.locale ?? "fr",
    createdAt: new Date().toISOString(),
  });

  return { id, alreadySubscribed: false };
}
