import { z } from "zod";

export const orderItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(99),
  fromKit: z.boolean().optional(),
  frequency: z.string().optional(),
});

export const createOrderSchema = z.object({
  customerName: z.string().min(2),
  phone: z.string().min(8),
  email: z.union([z.string().email(), z.literal("")]).optional().default(""),
  city: z.string().min(2),
  notes: z.string().optional(),
  locale: z.enum(["fr", "ar"]).default("fr"),
  items: z.array(orderItemSchema).min(1),
});

export const singleProductOrderSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(99),
  customerName: z.string().min(2),
  phone: z.string().min(8),
  email: z.union([z.string().email(), z.literal("")]).optional().default(""),
  city: z.string().min(2),
  notes: z.string().optional(),
  locale: z.enum(["fr", "ar"]).default("fr"),
  frequency: z.string().optional(),
});

export const productReviewSchema = z.object({
  customerName: z.string().min(2).max(80),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
  locale: z.enum(["fr", "ar"]).default("fr"),
});

export const reviewStatusSchema = z.object({
  status: z.enum(["approved", "rejected", "pending"]),
});

export const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  projectType: z.string().min(1),
  message: z.string().min(10),
});

export const quoteSchema = z.object({
  company: z.string().min(2),
  email: z.string().email(),
  service: z.string().min(1),
  details: z.string().min(10),
});

export const newsletterSchema = z.object({
  email: z.string().email(),
  locale: z.enum(["fr", "ar"]).optional(),
});

export const stockMovementSchema = z.object({
  productId: z.string().min(1),
  type: z.enum(["in", "out", "adjustment"]),
  quantity: z.number().int().min(0),
  notes: z.string().optional(),
});

export const productCreateSchema = z.object({
  id: z.string().min(1),
  nameFr: z.string().min(1),
  nameAr: z.string().optional(),
  price: z.number().int().positive(),
  category: z.string().min(1),
  frequency: z.string().optional(),
  hasRfidSelector: z.boolean().optional(),
  images: z.array(z.string()).min(1),
  videos: z.array(z.string()).optional(),
  tutorialYoutubeUrl: z.string().optional(),
  stockQuantity: z.number().int().min(0),
  descriptionFr: z.string().min(1),
  descriptionAr: z.string().optional(),
  specs: z.record(z.string(), z.string()).optional(),
  compatibility: z.array(z.string()).optional(),
  isNew: z.boolean().optional(),
});

export const productUpdateSchema = productCreateSchema.partial().omit({ id: true });

export const kitCreateSchema = z.object({
  id: z.string().min(1),
  nameFr: z.string().min(1),
  nameAr: z.string().optional(),
  badgeFr: z.string().min(1),
  badgeAr: z.string().optional(),
  price: z.number().int().positive(),
  items: z.array(z.string().min(1)).min(1),
  image: z.string().min(1),
});

export const kitUpdateSchema = kitCreateSchema.partial().omit({ id: true });

export const blogCreateSchema = z.object({
  slug: z.string().min(1),
  titleFr: z.string().min(1),
  titleAr: z.string().optional(),
  excerptFr: z.string().min(1),
  excerptAr: z.string().optional(),
  category: z.string().min(1),
  readTime: z.string().min(1),
  publishedAt: z.string().min(1),
  image: z.string().min(1),
  galleryImages: z.array(z.string()).optional(),
  videos: z.array(z.string()).optional(),
  youtubeUrl: z.string().optional(),
  contentFr: z.array(z.string()).min(1),
  contentAr: z.array(z.string()).optional(),
  isPublished: z.boolean().optional(),
});

export const accountingEntrySchema = z.object({
  type: z.enum(["revenue", "expense", "refund"]),
  category: z.string().min(1),
  description: z.string().min(1),
  amount: z.number().int().positive(),
  orderId: z.string().optional(),
  reference: z.string().optional(),
  entryDate: z.string().min(1),
});

export const orderStatusSchema = z.object({
  status: z.enum([
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ]),
});

export const orderUpdateSchema = z.object({
  customerName: z.string().min(2).optional(),
  phone: z.string().min(8).optional(),
  email: z.string().email().optional(),
  city: z.string().min(2).optional(),
  notes: z.string().optional(),
  locale: z.enum(["fr", "ar"]).optional(),
  status: z
    .enum([
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ])
    .optional(),
});

export const blogUpdateSchema = blogCreateSchema.partial();

export const accountingUpdateSchema = accountingEntrySchema.partial();

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const homeCategoryCreateSchema = z.object({
  id: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "ID invalide (lettres minuscules, chiffres, tirets)"),
  labelFr: z.string().min(1),
  labelAr: z.string().optional(),
  subFr: z.string().min(1),
  subAr: z.string().optional(),
  href: z.string().min(1),
  image: z.string().min(1),
  icon: z.string().min(1).optional(),
  sortOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const homeCategoryUpdateSchema = homeCategoryCreateSchema
  .partial()
  .omit({ id: true });

export const productCategoryCreateSchema = z.object({
  id: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "ID invalide (lettres minuscules, chiffres, tirets)"),
  labelFr: z.string().min(1),
  labelAr: z.string().optional(),
  image: z.string().min(1),
  sortOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const productCategoryUpdateSchema = productCategoryCreateSchema
  .partial()
  .omit({ id: true });
