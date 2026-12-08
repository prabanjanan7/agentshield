import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const path = id.replaceAll('\\', '/');
          if (/\/node_modules\/(recharts|d3-[^/]+)\//.test(path)) return 'charts';
          if (path.includes('/node_modules/lucide-react/')) return 'icons';
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(path)) return 'react';
        }
      }
    }
  }
});
