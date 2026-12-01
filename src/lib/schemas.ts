import { z } from "zod";

const imagePath = z.string().startsWith("/assets/");

export const restaurantSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  description: z.string(),
  image: imagePath,
  imageAlt: z.string(),
  rating: z.string(),
  reviews: z.string(),
  deliveryTime: z.string(),
  deliveryFee: z.string(),
  tag: z.string(),
  category: z.string(),
  imageKey: z.string().optional(),
  address: z.string().optional(),
  open: z.boolean().optional(),
  distance: z.string().optional(),
  verified: z.boolean().optional(),
  coupon: z.string().optional(),
  featured: z.boolean().optional(),
  freeDelivery: z.boolean().optional(),
});

export const menuItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.string(),
  priceInCents: z.number().int().nonnegative(),
  image: imagePath,
  category: z.string(),
  available: z.boolean().optional(),
});

export const profileSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  email: z.email(),
  initials: z.string(),
  avatar: imagePath,
});

export const loginSchema = z.object({
  email: z.email("Informe um e-mail válido.").max(254),
  password: z.string().min(1, "Informe sua senha.").max(256),
  remember: z.boolean().optional(),
});

export type Restaurant = z.infer<typeof restaurantSchema>;
export type MenuItem = z.infer<typeof menuItemSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export type ApiResponse<T> =
  | { data: T }
  | { error: { code: string; message: string } };
