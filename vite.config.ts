import { defineConfig } from 'vite'

// Three.js changes far less often than the palace. Its own file stays cached
// between releases. It alone still exceeds Vite's 500 kB advisory.
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: (id) => (id.includes('/node_modules/three/') ? 'three' : undefined),
      },
    },
  },
})
