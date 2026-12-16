import type { Product } from "./types";

export const SHIPPING_FREE_FROM = 300;
export const SHIPPING_FEE = 25;
export const GIFT_FEE = 35;
export function publicUrl(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
}

export const BRAND = "نُخبة";
export const SHOP_CITY = "إدلب";
export const SHOP_PHONE = "0997836973";
export const WHATSAPP_NUMBER = "963997836973";

export function whatsappHref(text?: string) {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  if (!text) return base;
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function money(value: number) {
  return new Intl.NumberFormat("ar-SA", {
    style: "currency",
    currency: "SAR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function displaySize(product: Product) {
  return product.sizes.reduce((best, size) => (size.price < best.price ? size : best));
}

export function fromPrice(product: Product) {
  return displaySize(product).price;
}

export function previousPrice(price: number, previous?: number) {
  return previous && previous > price ? previous : undefined;
}

export function discountPercent(price: number, previous?: number) {
  const was = previousPrice(price, previous);
  if (!was) return 0;
  return Math.round((1 - price / was) * 100);
}

export function signaturePrice(product: Product) {
  return (product.sizes.find((size) => size.ml === 50) ?? product.sizes[0])?.price ?? 0;
}

export function totalStock(product: Product) {
  return product.sizes.reduce((sum, size) => sum + size.stock, 0);
}

export function shippingFor(subtotal: number) {
  if (subtotal <= 0 || subtotal >= SHIPPING_FREE_FROM) return 0;
  return SHIPPING_FEE;
}

export function phoneDigits(value: string) {
  return value.replace(/\D/g, "");
}

export function splitNotes(value: string) {
  return value
    .split(/[,،]/)
    .map((part) => part.trim())
    .filter(Boolean);
}
