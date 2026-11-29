import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development, React runs on :5173 and forwards API and image requests to the Node server on :5000.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000'
    }
  },
  build: { outDir: 'dist' }
});
