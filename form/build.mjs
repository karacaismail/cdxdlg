import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { build } from "esbuild";
import {
  DIMENSIONS,
  DISCOVERY_ROLES,
  DISCOVERY_VERSION,
  MOTIVES,
} from "../role-model.ts";

const here = import.meta.dirname;
const bundled = await build({
  entryPoints: [resolve(here, "app.ts")],
  bundle: true,
  write: false,
  format: "iife",
  minify: true,
  target: ["es2022"],
  legalComments: "none",
});
// Uyarlanan teslim: oyun efektleri ayrı dosyadır. Sayfa bu dosyayı koşullu indirir.
const fxBuild = (entry) => build({
  entryPoints: [resolve(here, entry)],
  bundle: true,
  write: false,
  format: "esm",
  minify: true,
  target: ["es2022"],
  legalComments: "eof",
});
const fx = await fxBuild("fx/fx.ts");
// Arka plan parçacıkları en ağır parçadır. Ayrı dosyadır ve yalnız güçlü cihazda iner.
const fxBg = await fxBuild("fx/background.ts");
const js = bundled.outputFiles[0].text.replaceAll("</script", "<\\/script");
const css = await readFile(resolve(here, "styles.css"), "utf8");
const latin = (
  await readFile(resolve(here, "assets/Outfit-latin.woff2"))
).toString("base64");
const ext = (
  await readFile(resolve(here, "assets/Outfit-latin-ext.woff2"))
).toString("base64");
const fonts = `@font-face{font-family:Outfit;font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${ext}) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:Outfit;font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${latin}) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`;
const hash = createHash("sha256").update(js).digest("base64");
const html = `<!doctype html>
<html lang="tr" data-keyboard="false">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}' 'self'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'; worker-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="color-scheme" content="dark"><meta name="theme-color" content="#1a1030"><title>Rol keşfi</title>
<style>${fonts}\n${css}</style></head>
<body><div id="app"><p>Formu açmak için JavaScript etkin olmalıdır.</p></div>
<p id="announcement" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></p>
<p id="error" role="alert"></p>
<noscript><p>Bu form yanıtları hesaplamak için JavaScript kullanır. Tarayıcınızda JavaScript'i etkinleştirin.</p></noscript>
<script>${js}</script></body></html>`;
if (Buffer.byteLength(html) > 200000) {
  throw new Error("Form, 200.000 bayt boyut sınırını aştı.");
}
await writeFile(resolve(here, "../form.html"), html);
await writeFile(resolve(here, "../docs/index.html"), html);
await writeFile(resolve(here, "../docs/fx.js"), fx.outputFiles[0].text);
await writeFile(resolve(here, "../docs/fx-bg.js"), fxBg.outputFiles[0].text);
// Hizmet işçisi sayfayı cihaza kaydeder. Sayfa sonra internetsiz açılır.
// Sürüm sayfanın özetidir. Sayfa değişince eski kayıt silinir.
const version = createHash("sha256").update(html).digest("hex").slice(0, 12);
await writeFile(
  resolve(here, "../docs/sw.js"),
  `const PREFIX = "cdxdlg-";
const CACHE = PREFIX + "${version}";
const FILES = ["./", "./index.html"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: true });
      const fresh = fetch(req).then((res) => {
        if (res.ok) void cache.put(req, res.clone());
        return res;
      });
      if (hit) {
        fresh.catch(() => undefined);
        return hit;
      }
      return fresh.catch(async () => (req.mode === "navigate" ? (await cache.match("./index.html")) ?? Response.error() : Response.error()));
    }),
  );
});
`,
);
await writeFile(
  resolve(here, "../soru-bankasi.json"),
  `${JSON.stringify(
    {
      version: DISCOVERY_VERSION,
      validation:
        "Original exploratory items; Turkish psychometric validation not_run",
      responseOptions: [0, 1, 2, 3, 4, "unsure", "skip"],
      scoring: {
        precedence: [
          "range_at_least_3_varies",
          "two_at_least_3_high",
          "all_at_most_1_low",
          "otherwise_explore",
        ],
        minimumNumericResponses: 2,
        incompleteEvidence:
          "Settle only if every 0–4 completion yields the same class",
      },
      dimensions: DIMENSIONS,
      roles: DISCOVERY_ROLES,
      optionalMotives: { scored: false, multiple: true, options: MOTIVES },
    },
    null,
    2,
  )}\n`,
);
console.log(
  `form.html: ${Buffer.byteLength(html)} bytes, standalone, no remote assets. fx.js: ${fx.outputFiles[0].contents.length} bytes, fx-bg.js: ${fxBg.outputFiles[0].contents.length} bytes, optional`,
);
