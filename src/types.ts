export const categories = ["عود", "ورد", "مسك", "شرقي", "زهري", "خشبي", "منعش"] as const;
export const genders = ["رجالي", "نسائي", "للجنسين"] as const;
export const statuses = ["جديد", "قيد التجهيز", "تم الشحن", "مكتمل", "ملغي"] as const;
export const payments = ["عند الاستلام", "تحويل بنكي"] as const;

export type Category = (typeof categories)[number];
export type Gender = (typeof genders)[number];
export type OrderStatus = (typeof statuses)[number];
export type Payment = (typeof payments)[number];

export type Size = {
  ml: number;
  price: number;
  previousPrice?: number;
  stock: number;
};

export type WatchPhoto = {
  id: string;
  image: string;
};

export type Product = {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  category: Category;
  gender: Gender;
  notes: { top: string[]; heart: string[]; base: string[] };
  sizes: Size[];
  accent: string;
  image?: string;
  featured: boolean;
  bestseller: boolean;
  createdAt: string;
};

export type CartItem = {
  productId: string;
  ml: number;
  qty: number;
};

export type Order = {
  id: string;
  number: string;
  customer: {
    name: string;
    phone: string;
    city: string;
    address: string;
    note: string;
  };
  items: {
    productId: string;
    name: string;
    ml: number;
    qty: number;
    price: number;
  }[];
  subtotal: number;
  shipping: number;
  gift: boolean;
  giftFee: number;
  payment: Payment;
  total: number;
  status: OrderStatus;
  createdAt: string;
};

export type OrderInput = {
  name: string;
  phone: string;
  city: string;
  address: string;
  note: string;
  payment: Payment;
  gift: boolean;
};

export type Message = {
  id: string;
  name: string;
  phone: string;
  email: string;
  topic: string;
  body: string;
  read: boolean;
  createdAt: string;
};

export type StaffSession = {
  name: string;
  email: string;
};
