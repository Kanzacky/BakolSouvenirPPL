import { z } from "zod";

import { MAX_QUANTITY, MIN_QUANTITY } from "./pricing";

const phoneSchema = z
  .string()
  .trim()
  .min(8, "Nomor telepon minimal 8 digit.")
  .max(30, "Nomor telepon terlalu panjang.")
  .regex(/^[0-9+\-\s]+$/, "Nomor telepon hanya boleh berisi angka, +, -, atau spasi.");

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().default("");

export const shippingSchema = z.object({
  recipientName: z.string().trim().min(2, "Nama penerima minimal 2 karakter.").max(150, "Nama penerima terlalu panjang."),
  customerPhone: phoneSchema,
  addressLine: z.string().trim().min(5, "Alamat minimal 5 karakter.").max(255, "Alamat terlalu panjang."),
  addressLine2: optionalText(255),
  city: z.string().trim().min(2, "Kota wajib diisi.").max(100, "Nama kota terlalu panjang."),
  province: z.string().trim().min(2, "Provinsi wajib diisi.").max(100, "Nama provinsi terlalu panjang."),
  postalCode: z.string().trim().min(3, "Kode pos wajib diisi.").max(20, "Kode pos terlalu panjang."),
  country: z.string().trim().min(2, "Negara wajib diisi.").max(100, "Nama negara terlalu panjang.").default("Indonesia"),
  shippingNote: optionalText(1000),
});

export type ShippingInput = z.infer<typeof shippingSchema>;

export const orderSchema = z.object({
  productId: z.string().trim().min(1, "Produk tidak ditemukan."),
  quantity: z.coerce
    .number()
    .int("Jumlah harus bilangan bulat.")
    .min(MIN_QUANTITY, "Jumlah minimal 1 pcs.")
    .max(MAX_QUANTITY, `Jumlah maksimal ${MAX_QUANTITY} pcs.`),
  customText: z
    .string()
    .trim()
    .max(1000, "Detail custom maksimal 1000 karakter.")
    .optional()
    .default(""),
  customerPhone: phoneSchema,
});

export type OrderInput = z.infer<typeof orderSchema>;

export function readOrderFormData(formData: FormData) {
  return {
    productId: formData.get("productId"),
    quantity: formData.get("quantity"),
    customText: formData.get("customText") ?? "",
    customerPhone: formData.get("customerPhone"),
  };
}

export function readShippingFormData(formData: FormData) {
  return {
    recipientName: formData.get("recipientName") ?? "",
    customerPhone: formData.get("customerPhone") ?? "",
    addressLine: formData.get("addressLine") ?? "",
    addressLine2: formData.get("addressLine2") ?? "",
    city: formData.get("city") ?? "",
    province: formData.get("province") ?? "",
    postalCode: formData.get("postalCode") ?? "",
    country: formData.get("country") ?? "Indonesia",
    shippingNote: formData.get("shippingNote") ?? "",
  };
}

export function flattenFieldErrors(
  error: z.ZodError,
): Record<string, string[]> {
  return error.flatten().fieldErrors;
}
