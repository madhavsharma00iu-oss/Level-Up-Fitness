import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
    ...(await (async () => {
      if (
        process.env.NODE_ENV !== "production" &&
        process.env.REPL_ID !== undefined
      ) {
        try {
          const [cartographerMod, devBannerMod] = await Promise.all([
            import("@replit/vite-plugin-cartographer"),
            import("@replit/vite-plugin-dev-banner"),
          ]);
          return [
            cartographerMod.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
            devBannerMod.devBanner(),
          ];
        } catch {
          return [];
        }
      }
      return [];
    })()),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(
        import.meta.dirname,
        "..",
        "..",
        "attached_assets",
      ),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    strictPort: false,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: false,
    },
  },
  preview: {
    port: 5173,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
