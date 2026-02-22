import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { VitePWA } from "vite-plugin-pwa";
import { resolve } from "path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tanstackRouter(),
    react(),
    tailwindcss(),
    VitePWA({
      // "prompt" instead of "autoUpdate": the SW only takes control on the
      // next natural page load, so it never silently wipes the in-memory
      // CryptoKey mid-session and forces an unexpected re-authentication.
      registerType: "prompt",
      // Make the SW available during dev for easier testing
      devOptions: { enabled: true },
      // Include the SVG icon in the precache manifest
      includeAssets: ["icon.svg"],
      manifest: {
        // Stable app identity — decoupled from start_url so future URL
        // changes don't cause browsers to treat this as a new install.
        id: "/",
        name: "Arcanum — Password Manager",
        short_name: "Arcanum",
        description: "Local-first encrypted password vault",
        theme_color: "#0b0c10",
        background_color: "#0e0f14",
        display: "standalone",
        // Land users on the vault dashboard after install
        start_url: "/home",
        scope: "/",
        icons: [
          {
            src: "icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any",
          },
          {
            src: "icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            // Maskable: safe-zone is the inner circle of the LockMark
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // Precache all built JS/CSS/HTML and the SVG icon
        globPatterns: ["**/*.{js,css,html,svg}"],
        runtimeCaching: [
          // Cache Google Fonts stylesheets (CacheFirst, 1 year)
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-stylesheets",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // Cache Google Fonts webfont files (CacheFirst, 1 year)
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-webfonts",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
});
