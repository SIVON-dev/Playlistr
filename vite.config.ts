import { fileURLToPath } from 'node:url';
import preact from '@preact/preset-vite';
import { defineConfig } from 'vite';

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  base: '',
  plugins: [preact()],
  resolve: { alias: { '@': at('./src') } },
  build: {
    outDir: 'dist',
    target: 'chrome120',
    modulePreload: false,
    // Readable output: store reviewers go through it by hand.
    minify: false,
    rollupOptions: {
      input: { app: at('./app.html'), background: at('./src/background.ts') },
      output: {
        entryFileNames: (c) => (c.name === 'background' ? 'background.js' : 'assets/[name].js'),
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
});
