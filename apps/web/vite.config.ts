import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vercel serves this app from the domain root.
export default defineConfig({
  base: '/',
  plugins: [react()],
});
