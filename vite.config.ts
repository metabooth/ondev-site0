import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * 번들을 클래식 IIFE 로 출력하므로, index.html 의 진입 스크립트에서
 * `type="module"` / `crossorigin` 을 제거해 일반 스크립트로 바꾼다.
 * → file:// 로 더블클릭해 열어도 ES module CORS 차단 없이 실행된다.
 */
function classicScriptTag(): Plugin {
  return {
    name: 'classic-script-tag',
    transformIndexHtml(html) {
      // defer: module 의 기본 지연 실행을 유지해 #root 가 준비된 뒤 실행되게 함
      return html.replace(/<script type="module" crossorigin /g, '<script defer ');
    }
  };
}

export default defineConfig({
  // 상대 경로로 자산을 참조해 file:// 로 열어도 동작하도록 함
  base: './',
  plugins: [react(), classicScriptTag()],
  build: {
    // 이미지/JS 를 dist/assets 에 실제 파일로 출력
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        // ES module 대신 클래식 IIFE 번들 (CSS 는 런타임에 주입됨)
        format: 'iife',
        inlineDynamicImports: true,
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]'
      }
    }
  },
  server: {
    host: '0.0.0.0',
    port: 4173
  }
});
