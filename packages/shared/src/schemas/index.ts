import { z } from "zod";
import { MAX_PAGE_SIZE, DEFAULT_PAGE_SIZE, MAX_QUERY_LENGTH } from "../constants";

export const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email");
export const passwordSchema = z.string().min(8, "Use at least 8 characters").max(72);

export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1, "Enter your password") });
export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: emailSchema,
  password: passwordSchema,
});
export const forgotPasswordSchema = z.object({ email: emailSchema });
export const resetPasswordSchema = z.object({ token: z.string().min(10), password: passwordSchema });
export const changePasswordSchema = z.object({ currentPassword: z.string().min(1), newPassword: passwordSchema });
export const profileSchema = z.object({ name: z.string().trim().min(2).max(80), phone: z.string().trim().max(30).optional() });

export const addressSchema = z.object({
  label: z.string().trim().max(40).optional(),
  fullName: z.string().trim().min(2, "Enter the full name").max(100),
  phone: z.string().trim().min(5, "Enter a phone number").max(30),
  line1: z.string().trim().min(3, "Enter the street address").max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2, "Enter the city").max(100),
  region: z.string().trim().max(100).optional(),
  postalCode: z.string().trim().max(20).optional(),
  country: z.string().trim().min(2, "Enter the country").max(100),
  isDefault: z.boolean().optional(),
});
export type AddressInput = z.infer<typeof addressSchema>;

export const cartLineSchema = z.object({ productId: z.string().min(1), variantId: z.string().min(1), quantity: z.number().int().min(1).max(99) });
export const cartValidateSchema = z.object({ lines: z.array(cartLineSchema).max(50) });
export const deliveryDestinationSchema = z.object({
  countryCode: z.string().trim().regex(/^[A-Za-z]{2}$/).transform((value) => value.toUpperCase()).optional(),
  country: z.string().trim().min(2).max(100),
  city: z.string().trim().min(1).max(100),
  district: z.string().trim().max(100).optional(),
});
export const quoteSchema = z.object({
  lines: z.array(cartLineSchema).min(1).max(50),
  promoCode: z.string().trim().max(40).optional(),
  deliveryOptionId: z.string().optional(),
  destination: deliveryDestinationSchema.optional(),
});
export const promoValidateSchema = z.object({ code: z.string().trim().min(1).max(40), lines: z.array(cartLineSchema).max(50) });

export const createOrderSchema = z.object({
  lines: z.array(cartLineSchema).min(1).max(50),
  promoCode: z.string().trim().max(40).optional(),
  deliveryOptionId: z.string().optional(),
  destination: deliveryDestinationSchema.optional(),
  paymentMethod: z.enum(["COD"]),
  shippingAddress: addressSchema.omit({ isDefault: true }),
  saveAddress: z.boolean().optional(),
  customerNote: z.string().trim().max(500).optional(),
  email: emailSchema.optional(),
});
export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const reviewSchema = z.object({
  rating: z.number().int().min(1, "Choose a rating").max(5),
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().min(10, "Write at least 10 characters").max(2000),
});
export type ReviewInput = z.infer<typeof reviewSchema>;

/** Shared list contract (00 §5). */
export function listQuerySchema<S extends readonly string[], F extends z.ZodRawShape>(sortable: S, filterShape: F) {
  return z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
    q: z.string().trim().max(MAX_QUERY_LENGTH).optional(),
    sort: z.string().optional().refine(
      (v) => !v || v.split(",").every((p) => sortable.includes(p.split(":")[0] ?? "")),
      { message: "Unsupported sort field" },
    ),
    ...filterShape,
  });
}

export const PRODUCT_SORTABLE = ["createdAt", "soldCount", "ratingAvg", "price", "discountPercent", "title"] as const;
export const productListQuerySchema = listQuerySchema(PRODUCT_SORTABLE, {
  category: z.string().optional(),
  brand: z.string().optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  minRating: z.coerce.number().min(1).max(5).optional(),
  inStock: z.enum(["true", "false"]).optional(),
  onSale: z.enum(["true", "false"]).optional(),
  props: z.string().optional(),
});
export type ProductListQuery = z.infer<typeof productListQuerySchema>;
