import { copyFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { handleApi } from "./server/catalog.mjs";

function catalogApi(): Plugin {
  return {
    name: "catalog-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/api/")) return next();
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        const result = handleApi(req.method || "GET", req.url, req.headers, Buffer.concat(chunks).toString("utf8"));
        if (!result) return next();
        res.statusCode = result.status;
        for (const [key, value] of Object.entries(result.headers)) res.setHeader(key, value);
        res.end(result.status === 204 ? "" : JSON.stringify(result.body));
      });
    },
  };
}

function siteBase(command: string) {
  const fromEnv = process.env.VITE_BASE?.trim();
  if (fromEnv) return fromEnv.endsWith("/") ? fromEnv : `${fromEnv}/`;
  return command === "build" ? "/bayt-al-attour/" : "/";
}

export default defineConfig(({ command }) => ({
  base: siteBase(command),
  plugins: [
    react(),
    catalogApi(),
    {
      name: "github-pages-spa",
      closeBundle() {
        const dist = resolve("dist");
        copyFileSync(resolve(dist, "index.html"), resolve(dist, "404.html"));
      },
    },
  ],
  server: { port: 5173 },
}));
