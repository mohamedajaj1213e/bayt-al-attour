import type { Product, WatchPhoto } from "./types";

const PASSWORD = "Bayt@2026";

export type RemoteCatalog = {
  revision: number;
  products: Product[];
  watches: WatchPhoto[];
  updatedAt: string | null;
};

function apiBase() {
  const fromEnv = import.meta.env.VITE_API_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  if (location.hostname === "localhost" || location.hostname === "127.0.0.1") return "";
  return "https://bayt-al-attour-api.onrender.com";
}

async function request(method: "GET" | "PUT", body?: unknown) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 70000);
  try {
    const response = await fetch(`${apiBase()}/api/catalog`, {
      method,
      cache: "no-store",
      signal: controller.signal,
      headers: {
        "content-type": "application/json",
        "x-staff-password": PASSWORD,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!response.ok) throw new Error(String(response.status));
    return (await response.json()) as RemoteCatalog;
  } finally {
    window.clearTimeout(timer);
  }
}

export function fetchCatalog() {
  return request("GET");
}

export function pushCatalog(products: Product[], watches: WatchPhoto[]) {
  return request("PUT", { products, watches });
}
