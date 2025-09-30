// import { defineConfig } from 'vite';
// import react from '@vitejs/plugin-react-swc';
// import { resolve } from 'path';

// export default defineConfig({
//   plugins: [react()], // Only SWC plugin
//   server: {
//     host: 'localhost',
//     port: 8888,
//   },
//   resolve: {
//     alias: {
//       '@': resolve(__dirname, 'src'),
//     },
//   },
// });

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
// import {nodePolyfills} from 'vite-plugin-node-polyfills';
import { resolve } from 'path';
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // nodePolyfills({
    //   globals: {
    //     Buffer: true,
    //     global: true,
    //     process: true,
    //   },
    //   protocolImports: true,
    // }),
  ],
  server: {
    host: 'localhost',
    port: 8888,        
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
      buffer: 'buffer',
      process: 'process/browser',
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false, // Set to true if you want source maps in production
  },
  define: {
    global: 'globalThis',
  },
});