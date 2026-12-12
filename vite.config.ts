import { copyFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function siteBase(command: string) {
  const fromEnv = process.env.VITE_BASE?.trim();
  if (fromEnv) return fromEnv.endsWith("/") ? fromEnv : `${fromEnv}/`;
  return command === "build" ? "/bayt-al-attour/" : "/";
}

export default defineConfig(({ command }) => ({
  base: siteBase(command),
  plugins: [
    react(),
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
