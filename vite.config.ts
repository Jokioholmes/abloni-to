import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Chemins relatifs : la même build sert sur le web et dans un conteneur Android.
  base: './',
  plugins: [react(), tailwindcss()],
});
