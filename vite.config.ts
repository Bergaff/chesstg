import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';

/** В разработке /admin отдаёт admin.html, в сборке это отдельная страница. */
function adminRoute(): Plugin {
  return {
    name: 'admin-route',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url ?? '';
        if (url === '/admin' || url === '/admin/' || url.startsWith('/admin?')) {
          req.url = '/admin.html';
        }
        next();
      });
    },
  };
}

/**
 * Адрес, который попадает в мета-теги собранной страницы.
 *
 * `og:image` обязан быть абсолютным: краулер Telegram, Adsgram или поисковика
 * не разбирает относительные пути от поддомена, и превью в чате выходит серым
 * прямоугольником. Поэтому origin лежит в одном месте и подставляется на
 * сборке: переезд на свой домен - это `APP_ORIGIN=https://play.example.com
 * npm run build`, а не охота по строкам, где половина может остаться старой.
 * Значение по умолчанию - текущий боевой адрес, чтобы сборка без переменной
 * оставила в разметке рабочий URL, а не заглушку.
 */
const APP_ORIGIN = (process.env.APP_ORIGIN ?? 'https://chesstg.tgmg.workers.dev').replace(/\/+$/, '');

/** Подставляет `{{APP_ORIGIN}}` в HTML-шаблонах (и на dev-сервере тоже). */
function appOrigin(): Plugin {
  return {
    name: 'app-origin',
    transformIndexHtml(html) {
      return html.includes('{{APP_ORIGIN}}') ? html.replaceAll('{{APP_ORIGIN}}', APP_ORIGIN) : html;
    },
  };
}

export default defineConfig({
  plugins: [react(), adminRoute(), appOrigin()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
    },
  },
  test: {
    setupFiles: ['tests/setup.lang.ts'],
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        admin: fileURLToPath(new URL('./admin.html', import.meta.url)),
      },
    },
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
  },
});
