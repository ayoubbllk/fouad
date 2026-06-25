import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb } from "./index";
import {
  products,
  kits,
  blogPosts,
  adminUsers,
} from "./schema";
import { products as staticProducts, preconfiguredKits } from "@/data/products";
import {
  productTranslationsAr,
  kitTranslationsAr,
} from "@/data/product-translations";
import { blogArticles } from "@/data/blog";

function now() {
  return new Date().toISOString();
}

function productValues(p: (typeof staticProducts)[number]) {
  const tr = productTranslationsAr[p.id];
  return {
    id: p.id,
    nameFr: p.name,
    nameAr: tr?.nameAr ?? null,
    price: p.price,
    category: p.category,
    frequency: p.frequency ?? null,
    hasRfidSelector: p.hasRfidSelector ?? false,
    images: JSON.stringify(p.images),
    stockQuantity: p.stock ? 50 : 0,
    isInStock: p.stock,
    descriptionFr: p.description,
    descriptionAr: tr?.descriptionAr ?? null,
    specs: JSON.stringify(p.specs),
    compatibility: JSON.stringify(p.compatibility),
    kitCompatible: JSON.stringify(p.kitCompatible),
    isNew: p.isNew ?? false,
    createdAt: now(),
    updatedAt: now(),
  };
}

export async function seedDatabase() {
  const db = getDb();

  console.log("Syncing products...");
  const existingIds = new Set(
    (await db.select({ id: products.id }).from(products)).map((r) => r.id)
  );

  for (const p of staticProducts) {
    const values = productValues(p);
    if (existingIds.has(p.id)) {
      const { createdAt: _, ...updates } = values;
      await db
        .update(products)
        .set({ ...updates, updatedAt: now() })
        .where(eq(products.id, p.id));
    } else {
      await db.insert(products).values(values);
    }
  }
  console.log(`  → ${staticProducts.length} products synced`);

  console.log("Syncing kits...");
  const existingKitIds = new Set(
    (await db.select({ id: kits.id }).from(kits)).map((r) => r.id)
  );

  for (const kit of preconfiguredKits) {
    const kitTr = kitTranslationsAr[kit.id];
    const values = {
      id: kit.id,
      nameFr: kit.name,
      nameAr: kitTr?.nameAr ?? null,
      badgeFr: kit.badge,
      badgeAr: kitTr?.badgeAr ?? null,
      price: kit.price,
      items: JSON.stringify(kit.items),
      image: kit.image,
      createdAt: now(),
      updatedAt: now(),
    };
    if (existingKitIds.has(kit.id)) {
      const { createdAt: _, ...updates } = values;
      await db
        .update(kits)
        .set({ ...updates, updatedAt: now() })
        .where(eq(kits.id, kit.id));
    } else {
      await db.insert(kits).values(values);
    }
  }
  console.log(`  → ${preconfiguredKits.length} kits synced`);

  const existingBlog = await db.select().from(blogPosts).limit(1);
  if (existingBlog.length === 0) {
    console.log("Seeding blog posts...");
    for (const article of blogArticles) {
      await db.insert(blogPosts).values({
        id: crypto.randomUUID(),
        slug: article.slug,
        titleFr: article.title,
        titleAr: null,
        excerptFr: article.excerpt,
        excerptAr: null,
        category: article.category,
        readTime: article.readTime,
        publishedAt: article.date,
        image: article.image,
        contentFr: JSON.stringify(article.content),
        contentAr: null,
        isPublished: true,
        createdAt: now(),
        updatedAt: now(),
      });
    }
    console.log(`  → ${blogArticles.length} blog posts seeded`);
  }

  const existingAdmin = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, "admin@hitech.dz"))
    .limit(1);

  if (existingAdmin.length === 0) {
    console.log("Seeding admin user...");
    const passwordHash = await bcrypt.hash("admin123", 10);
    await db.insert(adminUsers).values({
      id: crypto.randomUUID(),
      email: "admin@hitech.dz",
      passwordHash,
      name: "Administrateur",
      role: "admin",
      createdAt: now(),
    });
    console.log("  → Admin: admin@hitech.dz / admin123");
  }

  console.log("Database seed complete.");
}
