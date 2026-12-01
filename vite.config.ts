import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Version TEST : construite depuis la branche `test` (détectée sur Vercel, Netlify,
 * Cloudflare Pages) ou avec VITE_APP_ENV=test. Tous les coffrets y sont ouverts.
 * Toute autre branche (ex. `main`) = PRODUCTION : un coffret par jour, sans Mode Test.
 */
const branch =
  process.env.VERCEL_GIT_COMMIT_REF || process.env.BRANCH || process.env.CF_PAGES_BRANCH || '';
const isTestBuild = process.env.VITE_APP_ENV === 'test' || branch === 'test';

export default defineConfig({
  plugins: [react()],
  define: {
    __TEST_BUILD__: JSON.stringify(isTestBuild),
  },
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
