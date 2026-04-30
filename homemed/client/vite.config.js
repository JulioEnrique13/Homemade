import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During local development the React dev server (port 5173) proxies /api calls
// to the Express server on port 3000. In production both are served by Express.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
