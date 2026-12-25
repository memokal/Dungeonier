import { defineConfig, type Plugin } from 'vite';

// file:// üzerinden doğrudan çift tıklayarak da çalışması için module/crossorigin kaldırılır
function dosyaUyumluHtml(): Plugin {
  return {
    name: 'dosya-uyumlu-html',
    transformIndexHtml(html) {
      return html
        .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/g, '<script defer src="$1"></script>')
        .replace(/ crossorigin/g, '');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [dosyaUyumluHtml()],
  build: {
    assetsInlineLimit: 300000,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
        entryFileNames: 'assets/oyun.js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
