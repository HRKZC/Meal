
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
        description: "بوابة صرف وجبات الموظفين",
        lang: "ar",
        dir: "rtl" as const,
        start_url: "/",
        scope: "/",
        display: "standalone" as const,
        orientation: "portrait" as const,
        theme_color: "#0f7545",
        background_color: "#f4f7f5",
        icons: [
          {
            src: "/pwa-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any" as const
          },
          {
            src: "/pwa-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any" as const
          }
        ]
      }
    })
  ],
  server: {
    port: 5173
  }
});
