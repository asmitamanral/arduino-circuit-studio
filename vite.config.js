import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  build: {
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'vendor-three';
          if (id.includes('/src/lessons/')) return 'lessons-data';
          if (
            id.includes('/src/utils/digital') ||
            id.includes('/src/utils/vivado') ||
            id.includes('/src/utils/trainerExtras') ||
            id.includes('/src/three/trainer3d')
          ) {
            return 'digital-lab';
          }
        },
      },
    },
  },
});
