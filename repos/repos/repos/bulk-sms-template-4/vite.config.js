import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      // Proxy API requests to the backend
      '/tolu/api': {
        target: 'https://stage.brivas.io',
        changeOrigin: true,
        secure: false,
        // Remove /tolu/api from the start of the path when proxying
        rewrite: (path) => path.replace(/^\/tolu\/api/, '/tolu/api'),
      },
    },
  },
});