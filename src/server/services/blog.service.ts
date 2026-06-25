import { eq, desc } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { blogPosts, BlogPostRow } from "@/lib/db/schema";
import type { Locale } from "@/i18n/config";

export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  image: string;
  galleryImages: string[];
  videos: string[];
  youtubeUrl?: string;
  content: string[];
}

function rowToArticle(row: BlogPostRow, locale: Locale = "fr"): BlogArticle {
  return {
    slug: row.slug,
    title: locale === "ar" && row.titleAr ? row.titleAr : row.titleFr,
    excerpt:
      locale === "ar" && row.excerptAr ? row.excerptAr : row.excerptFr,
    category: row.category,
    readTime: row.readTime,
    date: row.publishedAt,
    image: row.image,
    galleryImages: JSON.parse(row.galleryImages ?? "[]") as string[],
    videos: JSON.parse(row.videos ?? "[]") as string[],
    youtubeUrl: row.youtubeUrl ?? undefined,
    content: JSON.parse(
      locale === "ar" && row.contentAr ? row.contentAr : row.contentFr
    ) as string[],
  };
}

export async function getAllArticles(locale: Locale = "fr", publishedOnly = true) {
  const db = getDb();
  let rows: BlogPostRow[];

  if (publishedOnly) {
    rows = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.isPublished, true))
      .orderBy(desc(blogPosts.publishedAt));
  } else {
    rows = await db
      .select()
      .from(blogPosts)
      .orderBy(desc(blogPosts.publishedAt));
  }

  return rows.map((r) => rowToArticle(r, locale));
}

export async function getArticleBySlug(slug: string, locale: Locale = "fr") {
  const db = getDb();
  const rows = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.slug, slug))
    .limit(1);

  if (!rows[0]) return null;
  return rowToArticle(rows[0], locale);
}

export async function createArticle(data: {
  slug: string;
  titleFr: string;
  titleAr?: string;
  excerptFr: string;
  excerptAr?: string;
  category: string;
  readTime: string;
  publishedAt: string;
  image: string;
  galleryImages?: string[];
  videos?: string[];
  youtubeUrl?: string;
  contentFr: string[];
  contentAr?: string[];
  isPublished?: boolean;
}) {
  const db = getDb();
  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  await db.insert(blogPosts).values({
    id,
    slug: data.slug,
    titleFr: data.titleFr,
    titleAr: data.titleAr ?? null,
    excerptFr: data.excerptFr,
    excerptAr: data.excerptAr ?? null,
    category: data.category,
    readTime: data.readTime,
    publishedAt: data.publishedAt,
    image: data.image,
    galleryImages: JSON.stringify(data.galleryImages ?? []),
    videos: JSON.stringify(data.videos ?? []),
    youtubeUrl: data.youtubeUrl ?? null,
    contentFr: JSON.stringify(data.contentFr),
    contentAr: data.contentAr ? JSON.stringify(data.contentAr) : null,
    isPublished: data.isPublished ?? true,
    createdAt: now,
    updatedAt: now,
  });

  return getArticleBySlug(data.slug);
}

export async function updateArticle(
  id: string,
  data: Partial<{
    slug: string;
    titleFr: string;
    titleAr: string;
    excerptFr: string;
    excerptAr: string;
    category: string;
    readTime: string;
    publishedAt: string;
    image: string;
    galleryImages: string[];
    videos: string[];
    youtubeUrl: string;
    contentFr: string[];
    contentAr: string[];
    isPublished: boolean;
  }>
) {
  const db = getDb();
  const updates: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  };

  if (data.slug !== undefined) updates.slug = data.slug;
  if (data.titleFr !== undefined) updates.titleFr = data.titleFr;
  if (data.titleAr !== undefined) updates.titleAr = data.titleAr;
  if (data.excerptFr !== undefined) updates.excerptFr = data.excerptFr;
  if (data.excerptAr !== undefined) updates.excerptAr = data.excerptAr;
  if (data.category !== undefined) updates.category = data.category;
  if (data.readTime !== undefined) updates.readTime = data.readTime;
  if (data.publishedAt !== undefined) updates.publishedAt = data.publishedAt;
  if (data.image !== undefined) updates.image = data.image;
  if (data.galleryImages !== undefined)
    updates.galleryImages = JSON.stringify(data.galleryImages);
  if (data.videos !== undefined) updates.videos = JSON.stringify(data.videos);
  if (data.youtubeUrl !== undefined)
    updates.youtubeUrl = data.youtubeUrl || null;
  if (data.contentFr !== undefined)
    updates.contentFr = JSON.stringify(data.contentFr);
  if (data.contentAr !== undefined)
    updates.contentAr = JSON.stringify(data.contentAr);
  if (data.isPublished !== undefined) updates.isPublished = data.isPublished;

  await db.update(blogPosts).set(updates).where(eq(blogPosts.id, id));

  const rows = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.id, id))
    .limit(1);

  return rows[0] ? rowToArticle(rows[0]) : null;
}

export async function deleteArticle(id: string) {
  const db = getDb();
  await db.delete(blogPosts).where(eq(blogPosts.id, id));
}

export async function getAllArticlesAdmin() {
  const db = getDb();
  const rows = await db
    .select()
    .from(blogPosts)
    .orderBy(desc(blogPosts.publishedAt));

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    titleFr: r.titleFr,
    titleAr: r.titleAr,
    excerptFr: r.excerptFr,
    category: r.category,
    readTime: r.readTime,
    publishedAt: r.publishedAt,
    image: r.image,
    isPublished: r.isPublished,
    createdAt: r.createdAt,
  }));
}

export async function getArticleRowById(id: string) {
  const db = getDb();
  const rows = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.id, id))
    .limit(1);
  return rows[0] ?? null;
}
