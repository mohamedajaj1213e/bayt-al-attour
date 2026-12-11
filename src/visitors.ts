import { useEffect, useState } from "react";

const API = "https://abacus.jasoncameron.dev";
const NAMESPACE = "mohamedajaj1213e-bayt-al-attour";
const KEY = "visitors";
const SESSION = "bayt-visitor-counted";
const CACHE = "bayt-visitor-count";

let recording = false;

function isLocalHost() {
  return location.hostname === "localhost" || location.hostname === "127.0.0.1";
}

function readCache() {
  const raw = localStorage.getItem(CACHE);
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

function remember(value: number) {
  localStorage.setItem(CACHE, String(value));
  return value;
}

async function request(action: "hit" | "get") {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(`${API}/${action}/${NAMESPACE}/${KEY}`, {
      cache: "no-store",
      signal: controller.signal,
    });
    if (response.status === 404) return 0;
    if (!response.ok) throw new Error(String(response.status));
    const data = (await response.json()) as { value?: number };
    if (typeof data.value !== "number") throw new Error("bad counter");
    return remember(data.value);
  } finally {
    window.clearTimeout(timer);
  }
}

export function recordVisit() {
  if (isLocalHost() || recording || sessionStorage.getItem(SESSION) === "1") return;
  recording = true;
  void request("hit")
    .then(() => {
      sessionStorage.setItem(SESSION, "1");
    })
    .catch(() => {
      recording = false;
    });
}

export function useVisitorCount() {
  const [label, setLabel] = useState(() => {
    const cached = readCache();
    return cached == null ? "…" : cached.toLocaleString("en-US");
  });

  useEffect(() => {
    let live = true;
    request("get")
      .then((value) => {
        if (live) setLabel(value.toLocaleString("en-US"));
      })
      .catch(() => {
        if (!live) return;
        const cached = readCache();
        setLabel(cached == null ? "—" : cached.toLocaleString("en-US"));
      });
    return () => {
      live = false;
    };
  }, []);

  return label;
}
