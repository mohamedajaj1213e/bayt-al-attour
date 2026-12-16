import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { seedMessages, seedOrders, seedProducts } from "./data";
import { GIFT_FEE, shippingFor } from "./format";
import type { CartItem, Message, Order, OrderInput, Product, StaffSession, WatchPhoto } from "./types";

export const STAFF_LOGIN = {
  email: "employee@bayt.sa",
  password: "Bayt@2026",
  name: "سارة العتيبي",
};

const KEY = "bayt-al-attour-v1";

type State = {
  products: Product[];
  orders: Order[];
  messages: Message[];
  cart: CartItem[];
  wishlist: string[];
  watches: WatchPhoto[];
  staff: StaffSession | null;
};

const initial: State = {
  products: seedProducts,
  orders: seedOrders,
  messages: seedMessages,
  cart: [],
  wishlist: [],
  watches: [],
  staff: null,
};

function validProduct(product: Product) {
  return Boolean(
    product &&
      product.id &&
      product.name &&
      product.notes &&
      Array.isArray(product.notes.top) &&
      Array.isArray(product.notes.heart) &&
      Array.isArray(product.notes.base) &&
      Array.isArray(product.sizes) &&
      product.sizes.length > 0,
  );
}

function withPreviousPrices(products: Product[]) {
  if (localStorage.getItem("bayt-price-offer-v1")) return products;
  localStorage.setItem("bayt-price-offer-v1", "1");
  return products.map((product) => {
    const seed = seedProducts.find((item) => item.id === product.id);
    if (!seed) return product;
    let changed = false;
    const sizes = product.sizes.map((size) => {
      if (size.previousPrice && size.previousPrice > size.price) return size;
      const match = seed.sizes.find(
        (item) => item.ml === size.ml && item.price === size.price && item.previousPrice && item.previousPrice > size.price,
      );
      if (!match?.previousPrice) return size;
      changed = true;
      return { ...size, previousPrice: match.previousPrice };
    });
    return changed ? { ...product, sizes } : product;
  });
}

function validWatch(item: WatchPhoto) {
  return Boolean(item && item.id && typeof item.image === "string" && item.image.startsWith("data:image"));
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial;
    const data = JSON.parse(raw) as Partial<State>;
    if (!Array.isArray(data.products) || !data.products.every(validProduct)) return initial;
    return {
      products: withPreviousPrices(data.products),
      orders: Array.isArray(data.orders) ? data.orders : [],
      messages: Array.isArray(data.messages) ? data.messages : [],
      cart: Array.isArray(data.cart) ? data.cart : [],
      wishlist: Array.isArray(data.wishlist) ? data.wishlist : [],
      watches: Array.isArray(data.watches) ? data.watches.filter(validWatch) : [],
      staff: data.staff?.name && data.staff.email ? data.staff : null,
    };
  } catch {
    return initial;
  }
}

export type CartLine = CartItem & {
  product?: Product;
  size?: Product["sizes"][number];
  lineTotal: number;
};

type StoreApi = State & {
  addToCart: (productId: string, ml: number, qty?: number) => "ok" | "stock" | "missing";
  setQty: (productId: string, ml: number, qty: number) => void;
  removeFromCart: (productId: string, ml: number) => void;
  clearCart: () => void;
  toggleWish: (id: string) => void;
  placeOrder: (input: OrderInput) => { ok: true; order: Order } | { ok: false; error: string };
  login: (email: string, password: string) => boolean;
  logout: () => void;
  saveProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  setOrderStatus: (id: string, status: Order["status"]) => void;
  addMessage: (input: Omit<Message, "id" | "read" | "createdAt">) => void;
  markMessage: (id: string, read: boolean) => void;
  deleteMessage: (id: string) => void;
  addWatchPhotos: (images: string[]) => "ok" | "limit";
  deleteWatchPhoto: (id: string) => void;
  resetDemo: () => void;
};

const Ctx = createContext<StoreApi | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* الصور الكبيرة قد تتجاوز سعة المتصفح */
    }
  }, [state]);

  const addToCart: StoreApi["addToCart"] = (productId, ml, qty = 1) => {
    const current = stateRef.current;
    const product = current.products.find((item) => item.id === productId);
    const size = product?.sizes.find((item) => item.ml === ml);
    if (!product || !size) return "missing";
    const existing = current.cart.find((item) => item.productId === productId && item.ml === ml);
    if ((existing?.qty ?? 0) + qty > size.stock) return "stock";
    setState((currentState) => {
      const live = currentState.products.find((item) => item.id === productId)?.sizes.find((item) => item.ml === ml);
      if (!live) return currentState;
      const found = currentState.cart.find((item) => item.productId === productId && item.ml === ml);
      const nextQty = (found?.qty ?? 0) + qty;
      if (nextQty > live.stock) return currentState;
      const cart = found
        ? currentState.cart.map((item) =>
            item.productId === productId && item.ml === ml ? { ...item, qty: nextQty } : item,
          )
        : [...currentState.cart, { productId, ml, qty }];
      return { ...currentState, cart };
    });
    return "ok";
  };

  const setQty: StoreApi["setQty"] = (productId, ml, qty) => {
    setState((current) => {
      if (qty <= 0) {
        return { ...current, cart: current.cart.filter((item) => !(item.productId === productId && item.ml === ml)) };
      }
      const stock = current.products.find((item) => item.id === productId)?.sizes.find((item) => item.ml === ml)?.stock ?? 0;
      const next = Math.min(qty, stock);
      if (next <= 0) {
        return { ...current, cart: current.cart.filter((item) => !(item.productId === productId && item.ml === ml)) };
      }
      return {
        ...current,
        cart: current.cart.map((item) => (item.productId === productId && item.ml === ml ? { ...item, qty: next } : item)),
      };
    });
  };

  const removeFromCart: StoreApi["removeFromCart"] = (productId, ml) => {
    setState((current) => ({
      ...current,
      cart: current.cart.filter((item) => !(item.productId === productId && item.ml === ml)),
    }));
  };

  const clearCart = () => setState((current) => ({ ...current, cart: [] }));

  const toggleWish = (id: string) => {
    setState((current) => ({
      ...current,
      wishlist: current.wishlist.includes(id)
        ? current.wishlist.filter((item) => item !== id)
        : [...current.wishlist, id],
    }));
  };

  const placeOrder: StoreApi["placeOrder"] = (input) => {
    const current = stateRef.current;
    if (current.cart.length === 0) return { ok: false, error: "السلة فارغة." };
    const items: Order["items"] = [];
    for (const line of current.cart) {
      const product = current.products.find((item) => item.id === line.productId);
      const size = product?.sizes.find((item) => item.ml === line.ml);
      if (!product || !size) return { ok: false, error: "في السلة منتج لم يعد متاحاً. راجعها ثم أعد المحاولة." };
      if (size.stock < line.qty) {
        return { ok: false, error: `الكمية المتاحة من ${product.name} (${size.ml} مل) هي ${size.stock}.` };
      }
      items.push({ productId: product.id, name: product.name, ml: size.ml, qty: line.qty, price: size.price });
    }
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = shippingFor(subtotal);
    const giftFee = input.gift ? GIFT_FEE : 0;
    const order: Order = {
      id: crypto.randomUUID(),
      number: `BA-${String(Date.now()).slice(-6)}`,
      customer: {
        name: input.name.trim(),
        phone: input.phone.trim(),
        city: input.city,
        address: input.address.trim(),
        note: input.note.trim(),
      },
      items,
      subtotal,
      shipping,
      gift: input.gift,
      giftFee,
      payment: input.payment,
      total: subtotal + shipping + giftFee,
      status: "جديد",
      createdAt: new Date().toISOString(),
    };
    setState((latest) => {
      if (latest.orders.some((item) => item.id === order.id)) return latest;
      const enough = order.items.every((item) => {
        const size = latest.products.find((product) => product.id === item.productId)?.sizes.find((entry) => entry.ml === item.ml);
        return Boolean(size && size.stock >= item.qty);
      });
      if (!enough || latest.cart.length === 0) return latest;
      const products = latest.products.map((product) => {
        const related = order.items.filter((item) => item.productId === product.id);
        if (related.length === 0) return product;
        return {
          ...product,
          sizes: product.sizes.map((size) => {
            const item = related.find((entry) => entry.ml === size.ml);
            return item ? { ...size, stock: size.stock - item.qty } : size;
          }),
        };
      });
      return { ...latest, products, cart: [], orders: [order, ...latest.orders] };
    });
    return { ok: true, order };
  };

  const login: StoreApi["login"] = (email, password) => {
    const ok = email.trim().toLowerCase() === STAFF_LOGIN.email && password === STAFF_LOGIN.password;
    if (!ok) return false;
    setState((current) => ({ ...current, staff: { name: STAFF_LOGIN.name, email: STAFF_LOGIN.email } }));
    return true;
  };

  const logout = () => setState((current) => ({ ...current, staff: null }));

  const saveProduct: StoreApi["saveProduct"] = (product) => {
    setState((current) => ({
      ...current,
      products: current.products.some((item) => item.id === product.id)
        ? current.products.map((item) => (item.id === product.id ? product : item))
        : [product, ...current.products],
    }));
  };

  const deleteProduct: StoreApi["deleteProduct"] = (id) => {
    setState((current) => ({
      ...current,
      products: current.products.filter((item) => item.id !== id),
      cart: current.cart.filter((item) => item.productId !== id),
      wishlist: current.wishlist.filter((item) => item !== id),
    }));
  };

  const setOrderStatus: StoreApi["setOrderStatus"] = (id, status) => {
    setState((current) => ({
      ...current,
      orders: current.orders.map((order) => (order.id === id ? { ...order, status } : order)),
    }));
  };

  const addMessage: StoreApi["addMessage"] = (input) => {
    const message: Message = { ...input, id: crypto.randomUUID(), read: false, createdAt: new Date().toISOString() };
    setState((current) =>
      current.messages.some((item) => item.id === message.id) ? current : { ...current, messages: [message, ...current.messages] },
    );
  };

  const markMessage: StoreApi["markMessage"] = (id, read) => {
    setState((current) => ({
      ...current,
      messages: current.messages.map((message) => (message.id === id ? { ...message, read } : message)),
    }));
  };

  const deleteMessage: StoreApi["deleteMessage"] = (id) => {
    setState((current) => ({ ...current, messages: current.messages.filter((message) => message.id !== id) }));
  };

  const addWatchPhotos: StoreApi["addWatchPhotos"] = (images) => {
    const room = 12 - stateRef.current.watches.length;
    const next = images.filter((image) => image.startsWith("data:image")).slice(0, Math.max(room, 0));
    if (next.length === 0) return "limit";
    setState((current) => ({
      ...current,
      watches: [...current.watches, ...next.map((image) => ({ id: crypto.randomUUID(), image }))].slice(0, 12),
    }));
    return next.length < images.length ? "limit" : "ok";
  };

  const deleteWatchPhoto: StoreApi["deleteWatchPhoto"] = (id) => {
    setState((current) => ({ ...current, watches: current.watches.filter((photo) => photo.id !== id) }));
  };

  const resetDemo = () => {
    setState((current) => ({ ...initial, staff: current.staff }));
  };

  const value: StoreApi = {
    ...state,
    addToCart,
    setQty,
    removeFromCart,
    clearCart,
    toggleWish,
    placeOrder,
    login,
    logout,
    saveProduct,
    deleteProduct,
    setOrderStatus,
    addMessage,
    markMessage,
    deleteMessage,
    addWatchPhotos,
    deleteWatchPhoto,
    resetDemo,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useStore must be used within StoreProvider");
  return value;
}

export function useCartLines(): CartLine[] {
  const { cart, products } = useStore();
  return cart.map((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    const size = product?.sizes.find((entry) => entry.ml === item.ml);
    return { ...item, product, size, lineTotal: size ? size.price * item.qty : 0 };
  });
}
