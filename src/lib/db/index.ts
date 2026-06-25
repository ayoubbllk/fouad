import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import path from "path";
import fs from "fs";
import * as schema from "./schema";
import { DEFAULT_HOME_CATEGORIES } from "@/data/home-categories-default";
import { DEFAULT_PRODUCT_CATEGORIES } from "@/data/product-categories-default";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "hitech.db");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

let sqlite: Database.Database | null = null;
let db: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDb() {
  if (!db) {
    ensureDataDir();
    sqlite = new Database(DB_PATH);
    sqlite.pragma("journal_mode = WAL");
    sqlite.pragma("foreign_keys = ON");
    db = drizzle(sqlite, { schema });
    initSchema(sqlite);
  }
  return db;
}

function initSchema(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name_fr TEXT NOT NULL,
      name_ar TEXT,
      price INTEGER NOT NULL,
      category TEXT NOT NULL,
      frequency TEXT,
      has_rfid_selector INTEGER DEFAULT 0,
      images TEXT NOT NULL,
      videos TEXT NOT NULL DEFAULT '[]',
      tutorial_youtube_url TEXT,
      stock_quantity INTEGER NOT NULL DEFAULT 0,
      is_in_stock INTEGER NOT NULL DEFAULT 1,
      description_fr TEXT NOT NULL,
      description_ar TEXT,
      specs TEXT NOT NULL,
      compatibility TEXT NOT NULL,
      kit_compatible TEXT NOT NULL DEFAULT '[]',
      is_new INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kits (
      id TEXT PRIMARY KEY,
      name_fr TEXT NOT NULL,
      name_ar TEXT,
      badge_fr TEXT NOT NULL,
      badge_ar TEXT,
      price INTEGER NOT NULL,
      items TEXT NOT NULL,
      image TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      city TEXT NOT NULL,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      subtotal INTEGER NOT NULL,
      total INTEGER NOT NULL,
      locale TEXT NOT NULL DEFAULT 'fr',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      unit_price INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      from_kit INTEGER DEFAULT 0,
      frequency TEXT,
      subtotal INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS stock_movements (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      type TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      previous_qty INTEGER NOT NULL,
      new_qty INTEGER NOT NULL,
      reference TEXT,
      notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blog_posts (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title_fr TEXT NOT NULL,
      title_ar TEXT,
      excerpt_fr TEXT NOT NULL,
      excerpt_ar TEXT,
      category TEXT NOT NULL,
      read_time TEXT NOT NULL,
      published_at TEXT NOT NULL,
      image TEXT NOT NULL,
      gallery_images TEXT NOT NULL DEFAULT '[]',
      videos TEXT NOT NULL DEFAULT '[]',
      youtube_url TEXT,
      content_fr TEXT NOT NULL,
      content_ar TEXT,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS accounting_entries (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      amount INTEGER NOT NULL,
      order_id TEXT REFERENCES orders(id),
      reference TEXT,
      entry_date TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      project_type TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS quote_requests (
      id TEXT PRIMARY KEY,
      company TEXT NOT NULL,
      email TEXT NOT NULL,
      service TEXT NOT NULL,
      details TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      locale TEXT DEFAULT 'fr',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      token TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
    CREATE INDEX IF NOT EXISTS idx_stock_product ON stock_movements(product_id);
    CREATE INDEX IF NOT EXISTS idx_accounting_date ON accounting_entries(entry_date);
    CREATE INDEX IF NOT EXISTS idx_blog_slug ON blog_posts(slug);

    CREATE TABLE IF NOT EXISTS home_categories (
      id TEXT PRIMARY KEY,
      label_fr TEXT NOT NULL,
      label_ar TEXT,
      sub_fr TEXT NOT NULL,
      sub_ar TEXT,
      href TEXT NOT NULL,
      image TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'Grid3x3',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS product_categories (
      id TEXT PRIMARY KEY,
      label_fr TEXT NOT NULL,
      label_ar TEXT,
      image TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS product_reviews (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      customer_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      locale TEXT NOT NULL DEFAULT 'fr',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_reviews_product ON product_reviews(product_id);
    CREATE INDEX IF NOT EXISTS idx_reviews_status ON product_reviews(status);
  `);

  runMigrations(database);
}

function runMigrations(database: Database.Database) {
  const productCols = database
    .prepare("PRAGMA table_info(products)")
    .all() as { name: string }[];
  const productNames = new Set(productCols.map((c) => c.name));

  if (!productNames.has("videos")) {
    database.exec(
      "ALTER TABLE products ADD COLUMN videos TEXT NOT NULL DEFAULT '[]'"
    );
  }
  if (!productNames.has("tutorial_youtube_url")) {
    database.exec("ALTER TABLE products ADD COLUMN tutorial_youtube_url TEXT");
  }

  const blogCols = database
    .prepare("PRAGMA table_info(blog_posts)")
    .all() as { name: string }[];
  const blogNames = new Set(blogCols.map((c) => c.name));

  if (!blogNames.has("gallery_images")) {
    database.exec(
      "ALTER TABLE blog_posts ADD COLUMN gallery_images TEXT NOT NULL DEFAULT '[]'"
    );
  }
  if (!blogNames.has("videos")) {
    database.exec(
      "ALTER TABLE blog_posts ADD COLUMN videos TEXT NOT NULL DEFAULT '[]'"
    );
  }
  if (!blogNames.has("youtube_url")) {
    database.exec("ALTER TABLE blog_posts ADD COLUMN youtube_url TEXT");
  }

  seedHomeCategoriesIfEmpty(database);
  seedProductCategoriesIfEmpty(database);
}

function seedHomeCategoriesIfEmpty(database: Database.Database) {
  const count = database
    .prepare("SELECT COUNT(*) as c FROM home_categories")
    .get() as { c: number };

  if (count.c > 0) return;

  const now = new Date().toISOString();
  const insert = database.prepare(`
    INSERT INTO home_categories (
      id, label_fr, label_ar, sub_fr, sub_ar, href, image, icon,
      sort_order, is_active, created_at, updated_at
    ) VALUES (
      @id, @labelFr, @labelAr, @subFr, @subAr, @href, @image, @icon,
      @sortOrder, 1, @now, @now
    )
  `);

  for (const cat of DEFAULT_HOME_CATEGORIES) {
    insert.run({ ...cat, now });
  }
}

function seedProductCategoriesIfEmpty(database: Database.Database) {
  const count = database
    .prepare("SELECT COUNT(*) as c FROM product_categories")
    .get() as { c: number };

  if (count.c > 0) return;

  const now = new Date().toISOString();
  const insert = database.prepare(`
    INSERT INTO product_categories (
      id, label_fr, label_ar, image, sort_order, is_active, created_at, updated_at
    ) VALUES (
      @id, @labelFr, @labelAr, @image, @sortOrder, 1, @now, @now
    )
  `);

  for (const cat of DEFAULT_PRODUCT_CATEGORIES) {
    insert.run({ ...cat, now });
  }
}

export { schema, DB_PATH };
