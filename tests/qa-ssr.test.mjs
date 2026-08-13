import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

import { countOccurrences, requestBuiltWorker } from "./helpers/worker.mjs";

function pngDimensions(buffer) {
  assert.equal(buffer.subarray(1, 4).toString("ascii"), "PNG", "icon must be a PNG image");
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

test("home page SSR contains the Night Brew brand and every core product region", async () => {
  const response = await requestBuiltWorker("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/iu);
  const html = await response.text();

  assert.match(html, /夜酿/u);
  assert.match(html, /NIGHT BREW/u);
  assert.match(html, /今日一杯/u);
  assert.match(html, /发现配方/u);
  assert.match(html, /搜索酒名或材料/u);
  assert.match(html, /我的配料柜|配料柜/u);
  assert.match(html, /AI 调酒师|问调酒师/u);
  assert.match(html, /理性饮酒/u);

  const cards = countOccurrences(html, /class="[^"]*\brecipe-card\b[^"]*"/gu);
  assert.ok(cards >= 80, `SSR must expose the full recipe catalog; received ${cards} recipe cards`);
});

test("production SSR and source tree contain no visible starter/loading placeholder", async () => {
  const response = await requestBuiltWorker("/");
  const html = await response.text();
  assert.doesNotMatch(html, /Your site is taking shape|Building your site|Starter Project|vinext-starter|codex-preview|SkeletonPreview|react-loading-skeleton/iu);

  const [page, layout] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
  ]);
  assert.doesNotMatch(`${page}\n${layout}`, /codex-preview|SkeletonPreview|Starter Project/iu);
});

test("recipe detail source includes ingredients, preparation and adjustment hand-off", async () => {
  const studio = await readFile(new URL("../components/CocktailStudio.tsx", import.meta.url), "utf8");
  assert.match(studio, /<h3>材料<\/h3>/u);
  assert.match(studio, /<h3>做法<\/h3>/u);
  assert.match(studio, /请 AI 帮我调整/u);
});

test("PWA manifest and icons satisfy standalone installability essentials", async () => {
  const manifestUrl = new URL("../public/manifest.webmanifest", import.meta.url);
  await access(manifestUrl);
  const manifest = JSON.parse(await readFile(manifestUrl, "utf8"));
  assert.ok(manifest.name && manifest.short_name && manifest.description);
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.scope, "/");
  assert.match(manifest.start_url, /^\//u);
  assert.match(manifest.theme_color, /^#[0-9a-f]{6}$/iu);
  assert.match(manifest.background_color, /^#[0-9a-f]{6}$/iu);

  const icon192 = manifest.icons.find((icon) => icon.sizes === "192x192" && icon.type === "image/png");
  const icon512 = manifest.icons.find((icon) => icon.sizes === "512x512" && icon.type === "image/png" && icon.purpose === "any");
  const maskable = manifest.icons.find((icon) => icon.sizes === "512x512" && /maskable/u.test(icon.purpose ?? ""));
  assert.ok(icon192, "manifest needs a 192x192 PNG icon");
  assert.ok(icon512, "manifest needs a 512x512 PNG icon");
  assert.ok(maskable, "manifest needs a maskable 512x512 icon");

  for (const [icon, expected] of [[icon192, 192], [icon512, 512], [maskable, 512]]) {
    const bytes = await readFile(new URL(`../public${icon.src}`, import.meta.url));
    assert.deepEqual(pngDimensions(bytes), { width: expected, height: expected }, `${icon.src} has incorrect physical dimensions`);
  }
});

test("App shell registers a safe service worker and renders a branded offline route", async () => {
  const [layout, registrar, worker] = await Promise.all([
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/PwaRegistrar.tsx", import.meta.url), "utf8"),
    readFile(new URL("../public/sw.js", import.meta.url), "utf8"),
  ]);
  assert.match(layout, /manifest:\s*"\/manifest\.webmanifest"/u);
  assert.match(layout, /appleWebApp/u);
  assert.match(layout, /<PwaRegistrar\s*\/>/u);
  assert.match(registrar, /serviceWorker\.register\("\/sw\.js",\s*\{\s*scope:\s*"\/"\s*\}\)/u);
  assert.match(worker, /addEventListener\("install"/u);
  assert.match(worker, /addEventListener\("activate"/u);
  assert.match(worker, /addEventListener\("fetch"/u);
  assert.match(worker, /url\.pathname\.startsWith\("\/api\/"\)/u, "service worker must exclude API traffic from caching");
  assert.match(worker, /request\.method\s*!==\s*"GET"/u, "service worker must never cache mutations");
  assert.match(worker, /"\/offline"/u);

  const offline = await requestBuiltWorker("/offline");
  assert.equal(offline.status, 200);
  const html = await offline.text();
  assert.match(html, /NIGHT BREW · OFFLINE/u);
  assert.match(html, /网络暂时离席/u);
  assert.match(html, /返回夜酿/u);
});
