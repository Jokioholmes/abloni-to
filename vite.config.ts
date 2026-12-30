import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => ({
  // Chemins relatifs : la même build sert sur le web et dans un conteneur Android.
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    // L'application Android embarque déjà tous les fichiers : pas de service worker.
    mode !== 'android' && VitePWA({
      // Pas de rechargement forcé : une nouvelle version s'active après fermeture de l'app.
      registerType: 'prompt',
      injectRegister: 'auto',
      manifest: false,
      workbox: {
        // Seuls les alphabets latins sont gardés : l'interface est en français.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}', '**/*-latin-*.woff2'],
      },
    }),
  ],
}));
