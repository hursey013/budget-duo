import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { mountEmulatorProxy } from './tools/firebase-emulator-proxy.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const proxy = env.VITE_USE_FIREBASE_EMULATORS === 'true'
    && env.VITE_FIREBASE_EMULATOR_PROXY === 'true';

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'firebase-emulator-proxy',
        apply: 'serve',
        configureServer(server) {
          if (proxy) mountEmulatorProxy(server.middlewares);
        }
      }
    ],
    server: { allowedHosts: ['.preview.chatgpt.site'] },
    build: { outDir: 'build' },
    test: {
      globals: true,
      include: ['src/**/*.test.{js,jsx}'],
      environment: 'jsdom'
    }
  };
});
