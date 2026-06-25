import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const products = sqliteTable("products", {
  id: text("id").primaryKey(),
  nameFr: text("name_fr").notNull(),
  nameAr: text("name_ar"),
  price: integer("price").notNull(),
  category: text("category").notNull(),
  frequency: text("frequency"),
  hasRfidSelector: integer("has_rfid_selector", { mode: "boolean" }).default(false),
  images: text("images").notNull(), // JSON array
  videos: text("videos").notNull().default("[]"), // JSON array — mp4 ou URLs
  tutorialYoutubeUrl: text("tutorial_youtube_url"), // lien tuto produit
  stockQuantity: integer("stock_quantity").notNull().default(0),
  isInStock: integer("is_in_stock", { mode: "boolean" }).notNull().default(true),
  descriptionFr: text("description_fr").notNull(),
  descriptionAr: text("description_ar"),
  specs: text("specs").notNull(), // JSON
  compatibility: text("compatibility").notNull(), // JSON array
  kitCompatible: text("kit_compatible").notNull().default("[]"), // JSON array
  isNew: integer("is_new", { mode: "boolean" }).default(false),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const kits = sqliteTable("kits", {
  id: text("id").primaryKey(),
  nameFr: text("name_fr").notNull(),
  nameAr: text("name_ar"),
  badgeFr: text("badge_fr").notNull(),
  badgeAr: text("badge_ar"),
  price: integer("price").notNull(),
  items: text("items").notNull(), // JSON array
  image: text("image").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const orders = sqliteTable("orders", {
  id: text("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  city: text("city").notNull(),
  notes: text("notes"),
  status: text("status").notNull().default("pending"),
  subtotal: integer("subtotal").notNull(),
  total: integer("total").notNull(),
  locale: text("locale").notNull().default("fr"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const orderItems = sqliteTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: text("product_id").notNull(),
  productName: text("product_name").notNull(),
  unitPrice: integer("unit_price").notNull(),
  quantity: integer("quantity").notNull(),
  fromKit: integer("from_kit", { mode: "boolean" }).default(false),
  frequency: text("frequency"),
  subtotal: integer("subtotal").notNull(),
});

export const stockMovements = sqliteTable("stock_movements", {
  id: text("id").primaryKey(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // in | out | adjustment | order
  quantity: integer("quantity").notNull(),
  previousQty: integer("previous_qty").notNull(),
  newQty: integer("new_qty").notNull(),
  reference: text("reference"),
  notes: text("notes"),
  createdAt: text("created_at").notNull(),
});

export const blogPosts = sqliteTable("blog_posts", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  titleFr: text("title_fr").notNull(),
  titleAr: text("title_ar"),
  excerptFr: text("excerpt_fr").notNull(),
  excerptAr: text("excerpt_ar"),
  category: text("category").notNull(),
  readTime: text("read_time").notNull(),
  publishedAt: text("published_at").notNull(),
  image: text("image").notNull(),
  galleryImages: text("gallery_images").notNull().default("[]"), // JSON photos supplémentaires
  videos: text("videos").notNull().default("[]"), // JSON vidéos mp4
  youtubeUrl: text("youtube_url"), // vidéo YouTube intégrée
  contentFr: text("content_fr").notNull(), // JSON paragraphs
  contentAr: text("content_ar"),
  isPublished: integer("is_published", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const accountingEntries = sqliteTable("accounting_entries", {
  id: text("id").primaryKey(),
  type: text("type").notNull(), // revenue | expense | refund
  category: text("category").notNull(),
  description: text("description").notNull(),
  amount: integer("amount").notNull(),
  orderId: text("order_id").references(() => orders.id),
  reference: text("reference"),
  entryDate: text("entry_date").notNull(),
  createdAt: text("created_at").notNull(),
});

export const contactMessages = sqliteTable("contact_messages", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  projectType: text("project_type").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("new"),
  createdAt: text("created_at").notNull(),
});

export const quoteRequests = sqliteTable("quote_requests", {
  id: text("id").primaryKey(),
  company: text("company").notNull(),
  email: text("email").notNull(),
  service: text("service").notNull(),
  details: text("details").notNull(),
  status: text("status").notNull().default("new"),
  createdAt: text("created_at").notNull(),
});

export const newsletterSubscribers = sqliteTable("newsletter_subscribers", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  locale: text("locale").default("fr"),
  createdAt: text("created_at").notNull(),
});

export const adminUsers = sqliteTable("admin_users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("admin"),
  createdAt: text("created_at").notNull(),
});

export const productCategories = sqliteTable("product_categories", {
  id: text("id").primaryKey(),
  labelFr: text("label_fr").notNull(),
  labelAr: text("label_ar"),
  image: text("image").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const homeCategories = sqliteTable("home_categories", {
  id: text("id").primaryKey(),
  labelFr: text("label_fr").notNull(),
  labelAr: text("label_ar"),
  subFr: text("sub_fr").notNull(),
  subAr: text("sub_ar"),
  href: text("href").notNull(),
  image: text("image").notNull(),
  icon: text("icon").notNull().default("Grid3x3"),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const productReviews = sqliteTable("product_reviews", {
  id: text("id").primaryKey(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  customerName: text("customer_name").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  status: text("status").notNull().default("pending"),
  locale: text("locale").notNull().default("fr"),
  createdAt: text("created_at").notNull(),
});

export const adminSessions = sqliteTable("admin_sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => adminUsers.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: text("expires_at").notNull(),
  createdAt: text("created_at").notNull(),
});

export type ProductRow = typeof products.$inferSelect;
export type KitRow = typeof kits.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type ProductCategoryRow = typeof productCategories.$inferSelect;
export type HomeCategoryRow = typeof homeCategories.$inferSelect;
export type ProductReviewRow = typeof productReviews.$inferSelect;
export type BlogPostRow = typeof blogPosts.$inferSelect;
export type AccountingEntryRow = typeof accountingEntries.$inferSelect;
