import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { outDir: 'build' },
  test: {
    globals: true,
    include: ['src/**/*.test.{js,jsx}'],
    environment: 'jsdom'
  }
});
