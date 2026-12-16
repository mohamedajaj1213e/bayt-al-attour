import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { fetchCatalog, pushCatalog } from "./catalogSync";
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

function isCustomCatalog(products: Product[], watches: WatchPhoto[]) {
  if (watches.length > 0) return true;
  if (products.length !== seedProducts.length) return true;
  return products.some((product) => {
    const seed = seedProducts.find((item) => item.id === product.id);
    if (!seed || product.image || product.name !== seed.name) return true;
    if (product.sizes.length !== seed.sizes.length) return true;
    return product.sizes.some((size, index) => {
      const original = seed.sizes[index];
      return size.ml !== original.ml || size.price !== original.price || size.stock !== original.stock;
    });
  });
}

function sharedCatalog(products: Product[], watches: WatchPhoto[]) {
  return {
    products: products.filter(validProduct),
    watches: watches.filter(validWatch).slice(0, 12),
  };
}

const SYNC_KEY = "bayt-catalog-sync";

function catalogHash(products: Product[], watches: WatchPhoto[]) {
  const shared = sharedCatalog(products, watches);
  const text = JSON.stringify({
    products: shared.products.map((product) => ({
      id: product.id,
      name: product.name,
      subtitle: product.subtitle,
      description: product.description,
      category: product.category,
      gender: product.gender,
      notes: product.notes,
      sizes: product.sizes,
      featured: product.featured,
      bestseller: product.bestseller,
      image: product.image ? `${product.image.length}:${product.image.slice(30, 90)}` : "",
    })),
    watches: shared.watches.map((photo) => ({
      id: photo.id,
      image: `${photo.image.length}:${photo.image.slice(30, 90)}`,
    })),
  });
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) hash = (Math.imul(31, hash) + text.charCodeAt(index)) | 0;
  return String(hash);
}

function readSync(): { revision: number; hash: string } | null {
  try {
    const raw = localStorage.getItem(SYNC_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as { revision?: unknown; hash?: unknown };
    if (typeof data.revision !== "number" || typeof data.hash !== "string") return null;
    return { revision: data.revision, hash: data.hash };
  } catch {
    return null;
  }
}

function writeSync(revision: number, products: Product[], watches: WatchPhoto[]) {
  try {
    localStorage.setItem(SYNC_KEY, JSON.stringify({ revision, hash: catalogHash(products, watches) }));
  } catch {
    /* النسخة المحلية تبقى حتى لو امتلأت مساحة المتصفح */
  }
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
  catalogNote: "" | "live" | "error";
};

const Ctx = createContext<StoreApi | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load);
  const [catalogReady, setCatalogReady] = useState(false);
  const [catalogNote, setCatalogNote] = useState<"" | "live" | "error">("");
  const stateRef = useRef(state);
  stateRef.current = state;
  const seenRevision = useRef(0);
  const suppressPush = useRef(false);
  const canPush = useRef(false);
  const dirty = useRef(false);

  const applyRemote = (products: Product[], watches: WatchPhoto[]) => {
    const nextProducts = withPreviousPrices(products.filter(validProduct));
    const nextWatches = watches.filter(validWatch);
    if (nextProducts.length !== products.filter(validProduct).length) return null;
    if (products.filter(validProduct).length !== products.length) return null;
    suppressPush.current = true;
    setState((current) => ({
      ...current,
      products: nextProducts,
      watches: nextWatches,
    }));
    return { products: nextProducts, watches: nextWatches };
  };

  const publish = async (products: Product[], watches: WatchPhoto[]) => {
    const snapshot = sharedCatalog(products, watches);
    const saved = await pushCatalog(snapshot.products, snapshot.watches);
    seenRevision.current = saved.revision;
    writeSync(saved.revision, snapshot.products, snapshot.watches);
    const same = catalogHash(stateRef.current.products, stateRef.current.watches) === catalogHash(snapshot.products, snapshot.watches);
    if (same) {
      dirty.current = false;
      suppressPush.current = true;
    } else {
      dirty.current = true;
    }
    return saved;
  };

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* الصور الكبيرة قد تتجاوز سعة المتصفح */
    }
  }, [state]);

  useEffect(() => {
    let cancel = false;
    const pull = async () => {
      const remote = await fetchCatalog();
      if (cancel) return;
      canPush.current = true;
      const local = stateRef.current;
      const mark = readSync();
      const unpublished = dirty.current || (mark !== null && mark.hash !== catalogHash(local.products, local.watches));
      const localCustom = isCustomCatalog(local.products, local.watches);
      const remoteCustom = remote.revision > 0 && isCustomCatalog(remote.products, remote.watches);
      const remoteIds = new Set(remote.products.map((product) => product.id));
      const remoteWatchIds = new Set(remote.watches.map((photo) => photo.id));
      const localExtras =
        local.products.some((product) => !remoteIds.has(product.id)) ||
        local.watches.some((photo) => !remoteWatchIds.has(photo.id));

      if (unpublished && (localCustom || dirty.current)) {
        await publish(local.products, local.watches);
      } else if (remoteCustom && localCustom && localExtras) {
        const mergedProducts = [
          ...remote.products.filter(validProduct),
          ...local.products.filter((product) => validProduct(product) && !remoteIds.has(product.id)),
        ];
        const mergedWatches = [
          ...remote.watches.filter(validWatch),
          ...local.watches.filter((photo) => validWatch(photo) && !remoteWatchIds.has(photo.id)),
        ].slice(0, 12);
        const applied = applyRemote(mergedProducts, mergedWatches);
        if (applied) await publish(applied.products, applied.watches);
      } else if (remoteCustom && !dirty.current) {
        const applied = applyRemote(remote.products, remote.watches);
        if (applied) {
          seenRevision.current = remote.revision;
          writeSync(remote.revision, applied.products, applied.watches);
        }
      } else if (localCustom) {
        await publish(local.products, local.watches);
      } else {
        seenRevision.current = remote.revision;
        suppressPush.current = true;
        if (!mark) writeSync(remote.revision, local.products, local.watches);
      }
      if (!cancel) setCatalogNote("live");
    };
    void pull()
      .catch(() => {
        if (!cancel) setCatalogNote("error");
      })
      .finally(() => {
        if (!cancel) setCatalogReady(true);
      });
    const poll = window.setInterval(() => {
      void fetchCatalog()
        .then(async (remote) => {
          if (cancel || dirty.current) return;
          canPush.current = true;
          const local = stateRef.current;
          const mark = readSync();
          if (mark && mark.hash !== catalogHash(local.products, local.watches)) return;
          const localCustom = isCustomCatalog(local.products, local.watches);
          if (remote.revision === 0 && localCustom) {
            await publish(local.products, local.watches);
            if (!cancel) setCatalogNote("live");
            return;
          }
          if (
            remote.revision > 0 &&
            localCustom &&
            !isCustomCatalog(remote.products, remote.watches)
          ) {
            await publish(local.products, local.watches);
            if (!cancel) setCatalogNote("live");
            return;
          }
          if (remote.revision === seenRevision.current || remote.revision === 0) return;
          const applied = applyRemote(remote.products, remote.watches);
          if (!applied) return;
          seenRevision.current = remote.revision;
          writeSync(remote.revision, applied.products, applied.watches);
          if (!cancel) setCatalogNote("live");
        })
        .catch(() => {
          /* الإبقاء على آخر كتالوج ظاهر */
        });
    }, 15000);
    return () => {
      cancel = true;
      window.clearInterval(poll);
    };
  }, []);

  useEffect(() => {
    if (!catalogReady || !canPush.current) return;
    if (suppressPush.current) {
      suppressPush.current = false;
      if (!dirty.current) return;
    }
    const timer = window.setTimeout(() => {
      const snapshot = sharedCatalog(stateRef.current.products, stateRef.current.watches);
      void pushCatalog(snapshot.products, snapshot.watches)
        .then((saved) => {
          seenRevision.current = saved.revision;
          writeSync(saved.revision, snapshot.products, snapshot.watches);
          if (catalogHash(stateRef.current.products, stateRef.current.watches) === catalogHash(snapshot.products, snapshot.watches)) {
            dirty.current = false;
          }
          setCatalogNote("live");
        })
        .catch(() => setCatalogNote("error"));
    }, 700);
    return () => window.clearTimeout(timer);
  }, [state.products, state.watches, catalogReady]);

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
    dirty.current = true;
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
    dirty.current = true;
    setState((current) => ({
      ...current,
      products: current.products.some((item) => item.id === product.id)
        ? current.products.map((item) => (item.id === product.id ? product : item))
        : [product, ...current.products],
    }));
  };

  const deleteProduct: StoreApi["deleteProduct"] = (id) => {
    dirty.current = true;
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
    dirty.current = true;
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
    dirty.current = true;
    setState((current) => ({ ...current, watches: current.watches.filter((photo) => photo.id !== id) }));
  };

  const resetDemo = () => {
    dirty.current = true;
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
    catalogNote,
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
