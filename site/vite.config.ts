import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  cacheDir: '.vite-layered-rain',
  server: { port: 3002, open: true, host: true },
});
