// Local dev server that behaves like Vercel: serves /public and runs /api
// functions using the same rewrites as vercel.json. No dependencies.
// Usage: npm run dev   (then open http://localhost:3000)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const PUBLIC = join(ROOT, 'public');
const PORT = Number(process.env.PORT ?? 3000);
const config = JSON.parse(await readFile(join(ROOT, 'vercel.json'), 'utf8'));

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8',
};

// Turn "/api/item/:type/random" into a regex with named groups.
const rewrites = config.rewrites.map(({ source, destination }) => {
  const names = [];
  const pattern = source.replace(/:(\w+)/g, (_, name) => {
    names.push(name);
    return '([^/]+)';
  });
  return { regex: new RegExp(`^${pattern}$`), names, destination };
});

function applyRewrites(pathname) {
  for (const { regex, names, destination } of rewrites) {
    const m = pathname.match(regex);
    if (!m) continue;
    let dest = destination;
    names.forEach((name, i) => (dest = dest.replaceAll(`:${name}`, encodeURIComponent(decodeURIComponent(m[i + 1])))));
    return dest;
  }
  return pathname;
}

async function runFunction(req, res, url) {
  const file = join(ROOT, `${url.pathname}.js`);
  if (!normalize(file).startsWith(join(ROOT, 'api') + sep)) return false;
  try {
    await stat(file);
  } catch {
    return false;
  }
  const mod = await import(pathToFileURL(file).href);
  req.query = Object.fromEntries(url.searchParams);
  await mod.default(req, res);
  return true;
}

async function serveStatic(res, pathname) {
  let file = normalize(join(PUBLIC, decodeURIComponent(pathname)));
  if (!file.startsWith(PUBLIC)) return false;
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    const body = await readFile(file);
    res.setHeader('Content-Type', MIME[extname(file)] ?? 'application/octet-stream');
    res.end(body);
    return true;
  } catch {
    return false;
  }
}

createServer(async (req, res) => {
  const original = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (original.pathname.startsWith('/api/')) {
      const rewritten = new URL(applyRewrites(original.pathname), original);
      for (const [k, v] of original.searchParams) if (!rewritten.searchParams.has(k)) rewritten.searchParams.set(k, v);
      if (await runFunction(req, res, rewritten)) return;
    } else if (await serveStatic(res, original.pathname)) {
      return;
    }
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('404 Not Found');
  } catch (err) {
    console.error(err);
    res.statusCode = 500;
    res.end('Dev server error');
  }
}).listen(PORT, () => console.log(`LootDrop dev server: http://localhost:${PORT}`));
