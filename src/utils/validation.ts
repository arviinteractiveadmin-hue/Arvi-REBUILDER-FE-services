import { z } from 'zod'

export const checkoutAddressSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  line1: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  region: z.string().min(2, 'State or region is required'),
  postalCode: z.string().min(5, 'Enter a valid postcode'),
  phone: z.string().min(8, 'Enter a valid phone number'),
})

export const productFormSchema = z.object({
  name: z.string().min(3, 'Product name must have at least 3 characters'),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens'),
  sku: z.string().min(3, 'SKU is required'),
  brand: z.string().min(2, 'Brand is required'),
  shortDescription: z.string().min(10, 'Add a short description'),
  description: z.string().min(20, 'Add a more complete description'),
  categoryId: z.string().min(1, 'Choose a category'),
  price: z.number().positive('Price must be greater than zero'),
  compareAtPrice: z.number().nonnegative().optional(),
  costPrice: z.number().nonnegative().optional(),
  stock: z.number().int().nonnegative(),
  lowStockThreshold: z.number().int().nonnegative(),
  weight: z.number().nonnegative().optional(),
  dimensions: z.string().optional(),
  seoTitle: z.string().min(3),
  seoDescription: z.string().min(10),
  status: z.enum(['draft', 'active', 'archived']),
})
