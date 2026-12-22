import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// GitHub Pages: reemplazá "chequera-digital" por el nombre de tu repositorio.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      
      manifest: {
        name: "La Chequera",
        short_name: "Chequera",
        description: "Una colección de vales especiales.",
        theme_color: "#241b20",
        background_color: "#241b20",
        display: "standalone",
        start_url: ".",
        icons: [
          { src: "pwa-192.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any" },
          { src: "pwa-512.svg", sizes: "512x512", type: "image/svg+xml", purpose: "any" }
        ]
      }
    })
  ],
  base: "/chequera-digital/"
});