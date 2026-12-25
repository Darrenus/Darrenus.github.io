// Single-use loopback form for moving public article text from a browser into
// a private temporary file. No X session or browser credentials are needed here.
import { createServer } from "node:http";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

const route = "/" + randomUUID();
let origin;
const server = createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'; form-action 'self'");
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  if (req.url !== route || "http://" + req.headers.host !== origin) {
    res.writeHead(404).end();
    return;
  }
  if (req.method === "GET") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end('<!doctype html><title>rong.bio · Local import</title><form method="post"><label>Public articles (JSON)<textarea name="articles" rows="8" cols="64" required></textarea></label><button>Save locally for review</button></form>');
    return;
  }
  if (req.method !== "POST" || req.headers.origin !== origin) {
    res.writeHead(403).end();
    return;
  }
  try {
    let body = "";
    for await (const chunk of req.setEncoding("utf8")) {
      body += chunk;
      if (body.length > 12_000_000) throw Error("Too large");
    }
    const articles = JSON.parse(new URLSearchParams(body).get("articles"));
    if (!Array.isArray(articles) || !articles.length) throw Error("Missing articles");
    const path = join(mkdtempSync(join(tmpdir(), "rong-articles-")), "public-articles.json");
    writeFileSync(path, JSON.stringify(articles), { mode: 0o600, flag: "wx" });
    console.log(path);
    res.end("Saved " + articles.length + " articles for local review. Nothing published.");
    server.close();
  } catch {
    res.writeHead(400).end("Invalid article batch.");
  }
});
server.listen(0, "127.0.0.1", () => {
  origin = "http://127.0.0.1:" + server.address().port;
  console.log(origin + route);
});
setTimeout(() => server.close(), 300_000).unref();
