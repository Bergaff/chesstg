import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Мета-теги собранной страницы - единственное, что видит краулер до запуска
 * JavaScript. Если в шаблоне снова появится абсолютный адрес, записанный
 * руками, переезд на свой домен оставит в чатах превью со старым хостом, и
 * заметим мы это не сразу: работает-то всё.
 */
describe('адрес приложения в разметке', () => {
  const html = readFileSync('index.html', 'utf8');
  const config = readFileSync('vite.config.ts', 'utf8');

  it('не содержит боевого хоста, вбитого в шаблон', () => {
    expect(html).not.toContain('workers.dev');
    expect(html.match(/\{\{APP_ORIGIN\}\}/g) ?? []).toHaveLength(3);
  });

  it('подставляет адрес и имеет значение по умолчанию', () => {
    expect(config).toContain('transformIndexHtml');
    expect(config).toContain("process.env.APP_ORIGIN ?? 'https://");
  });
});
