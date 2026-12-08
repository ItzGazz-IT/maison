import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The site lives at the root of maisondor.co.za, with a real address per page (see src/router.js).
export default defineConfig({
  base: '/',
  plugins: [react()],
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 700 },
});
