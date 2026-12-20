// Tiny static server that mirrors what the deploy workflow publishes:
// src/ as the site root, plus data/ and content/. No dependencies.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const port = Number(process.env.PORT || process.argv[2] || 8080);
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".md": "text/markdown", ".txt": "text/plain" };

createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const safe = normalize(p).replace(/^(\.\.[/\\])+/, "");
  const roots = safe.startsWith("/data/") || safe.startsWith("/content/") ? [repo] : [join(repo, "src")];
  for (const r of roots) {
    try {
      const body = await readFile(join(r, safe));
      res.writeHead(200, { "content-type": (types[extname(safe)] || "application/octet-stream") + "; charset=utf-8" });
      return res.end(body);
    } catch { /* try next */ }
  }
  try {
    const body = await readFile(join(repo, "src", "404.html"));
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" }); res.end(body);
  } catch { res.writeHead(404); res.end("Not found"); }
}).listen(port, () => console.log(`http://localhost:${port}/`));
