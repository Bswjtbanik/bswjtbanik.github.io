#!/usr/bin/env node
/**
 * Minimal static server for the `out/` export, mirroring GitHub Pages: trailing-slash dirs,
 * 404.html, correct image types, and gzip for text assets (so local Lighthouse runs are realistic).
 */
import { createServer } from "node:http";
import { gzipSync } from "node:zlib";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "out");
const port = Number(process.env.PORT ?? 3200);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json", ".txt": "text/plain", ".xml": "application/xml", ".ico": "image/x-icon", ".avif": "image/avif", ".webp": "image/webp" };
const compressible = /^(text\/|application\/(json|xml)|image\/svg)/;

createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
  let file = path.join(root, url);
  if (!file.startsWith(root)) return res.writeHead(403).end();
  try {
    if ((await stat(file)).isDirectory()) file = path.join(file, "index.html");
    const body = await readFile(file);
    const type = types[path.extname(file)] ?? "application/octet-stream";
    if (compressible.test(type) && /\bgzip\b/.test(req.headers["accept-encoding"] ?? "")) {
      return res.writeHead(200, { "content-type": type, "content-encoding": "gzip", vary: "accept-encoding" }).end(gzipSync(body));
    }
    res.writeHead(200, { "content-type": type }).end(body);
  } catch {
    const body = await readFile(path.join(root, "404.html")).catch(() => "Not found");
    res.writeHead(404, { "content-type": types[".html"] }).end(body);
  }
}).listen(port, "127.0.0.1", () => console.log(`Serving ${root} at http://127.0.0.1:${port}`));
