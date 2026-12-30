import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const sha256 = content => `'sha256-${createHash('sha256').update(content, 'utf8').digest('base64')}'`;

// Package the original markup with exact SHA-256 CSP hashes for all inlined <style> and <script> blocks (zero 'unsafe-inline').
export function offlineHTML() {
  const source = read('index.html');
  const cssCode = '\n' + read('style.css');
  const styleHash = sha256(cssCode);

  const scriptHashes = [];
  const scripts = [...source.matchAll(/<script defer src="\.\/([^"]+)"><\/script>/g)]
    .map(match => match[1])
    .filter(file => !['site.js', 'download.js', 'versions.js'].includes(file))
    .map(file => {
      const code = '\n' + read(file);
      if (/<\/script/i.test(code)) throw Error('Unsafe inline script in ' + file);
      scriptHashes.push(sha256(code));
      return '<script>' + code + '</script>';
    });

  const csp = [
    "default-src 'none'",
    `script-src ${scriptHashes.join(' ')}`,
    `style-src ${styleHash}`,
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'none'",
    "base-uri 'none'",
    "form-action 'none'"
  ].join('; ');

  const notice = read('LICENSE').trimEnd().replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  return source
    .replace(/<meta\b[^>]*\bhttp-equiv\s*=\s*(?:"Content-Security-Policy"|'Content-Security-Policy')[^>]*>\s*/gi, '')
    .replace(/<meta\b[^>]*\bname\s*=\s*(?:"robots"|'robots'|robots\b)[^>]*>\s*/gi, '')
    .replace(/<!-- web:head -->[\s\S]*?<!-- \/web:head -->/, () =>
      `<meta http-equiv="Content-Security-Policy" content="${csp}">\n  <meta name="robots" content="noindex">\n  <style>${cssCode}</style>`)
    .replace(/ *<!-- web:install -->[\s\S]*?<!-- \/web:install -->\n/, '    <p data-text="fixedVersion"></p>\n')
    .replace(/<a href="\.\/LICENSE" dir="ltr">([^<]+)<\/a>/, (_, label) =>
      '<details dir="ltr" lang="en"><summary>' + label + '</summary><pre>' + notice + '</pre></details>')
    .replace('</body>', () => scripts.join('\n') + '\n</body>');
}

export function buildOffline() {
  writeFileSync('offline.html', offlineHTML());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) buildOffline();
