import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "وجبات الموظفين",
        short_name: "وجباتي",
        description: "منصة إدارة وجبات الموظفين",
        lang: "ar",
        start_url: "/",
        scope: "/",
        display: "standalone",
        theme_color: "#123c2b",
        background_color: "#f5f7f4",
        icons: [
          { src: "/pwa-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/pwa-512.png", sizes: "512x512", type: "image/png", purpose: "any" }
        ]
      }
    })
  ],
  server: { port: 5173 }
});