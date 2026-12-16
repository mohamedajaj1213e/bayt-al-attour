import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const PASSWORD = "Bayt@2026";
const MAX_BYTES = 18_000_000;
const file = join(process.env.DATA_DIR || join(process.cwd(), "server-data"), "catalog.json");

function empty() {
  return { revision: 0, products: [], watches: [], updatedAt: null };
}

function readCatalog() {
  try {
    const data = JSON.parse(readFileSync(file, "utf8"));
    if (!data || !Array.isArray(data.products) || !Array.isArray(data.watches)) return empty();
    return {
      revision: Number(data.revision) || 0,
      products: data.products,
      watches: data.watches,
      updatedAt: data.updatedAt || null,
    };
  } catch {
    return empty();
  }
}

function writeCatalog(next) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, JSON.stringify(next));
  renameSync(tmp, file);
  return next;
}

function validProduct(product) {
  return Boolean(
    product &&
      typeof product.id === "string" &&
      typeof product.name === "string" &&
      product.notes &&
      Array.isArray(product.sizes) &&
      product.sizes.length > 0 &&
      product.sizes.every((size) => Number(size.ml) > 0 && Number(size.price) > 0),
  );
}

function validWatch(photo) {
  return Boolean(photo && typeof photo.id === "string" && typeof photo.image === "string" && photo.image.startsWith("data:image"));
}

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, PUT, OPTIONS",
  "access-control-allow-headers": "content-type, x-staff-password",
  "content-type": "application/json; charset=utf-8",
};

export function handleApi(method, url, headers, body) {
  const path = url.split("?")[0];
  if (method === "OPTIONS") return { status: 204, body: {}, headers: cors };
  if (path === "/api/health") return { status: 200, body: { ok: true }, headers: cors };
  if (path !== "/api/catalog") return null;

  if (method === "GET") {
    const catalog = readCatalog();
    return { status: 200, body: catalog, headers: cors };
  }

  if (method === "PUT") {
    const password = headers["x-staff-password"] || headers["X-Staff-Password"];
    if (password !== PASSWORD) return { status: 401, body: { error: "unauthorized" }, headers: cors };
    if (Buffer.byteLength(body || "") > MAX_BYTES) return { status: 413, body: { error: "too-large" }, headers: cors };
    let payload;
    try {
      payload = JSON.parse(body || "{}");
    } catch {
      return { status: 400, body: { error: "bad-json" }, headers: cors };
    }
    const products = Array.isArray(payload.products) ? payload.products.filter(validProduct) : null;
    const watches = Array.isArray(payload.watches) ? payload.watches.filter(validWatch).slice(0, 12) : null;
    if (!products || !watches || products.length > 80) return { status: 400, body: { error: "bad-catalog" }, headers: cors };
    const current = readCatalog();
    const next = writeCatalog({
      revision: current.revision + 1,
      products,
      watches,
      updatedAt: new Date().toISOString(),
    });
    return { status: 200, body: next, headers: cors };
  }

  return { status: 405, body: { error: "method" }, headers: cors };
}
