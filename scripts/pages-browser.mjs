import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { PAGES_BASE } from "./pages-base.mjs";

const directory = fileURLToPath(new URL("../dist-pages/", import.meta.url));
const contentTypes = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".json": "application/json",
};
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  const requested = resolve(directory, pathname.slice(PAGES_BASE.length));
  if (
    !pathname.startsWith(PAGES_BASE) ||
    (requested + sep !== directory && !requested.startsWith(directory))
  ) {
    res.writeHead(404).end();
    return;
  }
  try {
    const entry = await stat(requested).catch(() => null);
    const file = entry?.isDirectory() ? resolve(requested, "index.html") : requested;
    const body = await readFile(file);
    res
      .writeHead(200, { "Content-Type": contentTypes[extname(file)] ?? "application/octet-stream" })
      .end(body);
  } catch {
    if (req.headers.accept?.includes("text/html")) {
      res
        .writeHead(404, { "Content-Type": "text/html" })
        .end(await readFile(resolve(directory, "404.html")));
      return;
    }
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));

// Test OCR plumbing with a printed-text sample. This does not measure clinical accuracy.
async function scanLabel(page, text) {
  const image = await page.evaluate((label) => {
    const canvas = document.createElement("canvas");
    canvas.width = 980;
    canvas.height = 200;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 980, 200);
    ctx.fillStyle = "black";
    ctx.font = "bold 72px sans-serif";
    ctx.fillText(label, 36, 120);
    return canvas.toDataURL().split(",")[1];
  }, text);
  await page.getByText("Read a medicine pack photo", { exact: true }).click();
  await page.getByRole("checkbox").first().check();
  await page.locator("input[type=file]").setInputFiles({
    name: "pack.png",
    mimeType: "image/png",
    buffer: Buffer.from(image, "base64"),
  });
  const firstResult = page
    .locator("main details [role=status] button,main details [role=alert]")
    .first();
  await firstResult.waitFor({ timeout: 65000 });
  return firstResult;
}

let browser;
try {
  browser = await chromium.launch({ args: ["--no-sandbox"] });
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1280, height: 800 },
  ]) {
    const context = await browser.newContext({ viewport });
    try {
      const page = await context.newPage();
      const base = `http://127.0.0.1:${server.address().port}${PAGES_BASE}`;
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(base);
      await page.getByRole("link", { name: "Specialist desks" }).first().click();
      await page.getByRole("heading", { name: "Specialist desks" }).waitFor();
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      if (viewport.width === 390) {
        await page.goto(base + "pharmacy/");
        const requests = [];
        page.on("request", (r) => requests.push([r.method(), r.url()]));
        const word = await scanLabel(page, "MUSCOREX");
        assert.match(await word.innerText(), /muscorex/i);
        assert.equal(
          requests.every(
            ([method, url]) =>
              method === "GET" &&
              (url.startsWith(base) || url.startsWith("blob:" + new URL(base).origin + "/")),
          ),
          true,
        );
        await word.click();
        await page
          .getByText(/Short-term relief of painful muscle spasm/)
          .first()
          .waitFor();
        await page.locator("summary").filter({ hasText: "Muscorex Injection" }).click();
        await page.getByText(/Do not give this to anyone under 16/).waitFor();
      }
      await context.setOffline(true);
      const response = await page.goto(base + "pharmacy/");
      assert.equal(response?.fromServiceWorker(), true);
      if (viewport.width === 390) {
        const word = await scanLabel(page, "THIOCOLCHICOSIDE");
        assert.match(await word.innerText(), /thiocolchicoside/i);
        await word.click();
        await page.locator("summary").filter({ hasText: "Perocell-Duo" }).click();
        await page.getByText(/seven consecutive days/).waitFor();
        await page.getByRole("button", { name: "Clear photo and results" }).click();
        await page.reload();
        const unknown = await scanLabel(page, "GILLMAN LIMITED");
        assert.match(await unknown.innerText(), /No reliable medicine name/);
        assert.equal(await page.getByRole("textbox").first().inputValue(), "");
        await page.getByRole("button", { name: "Clear photo and results" }).click();
      }
      const search = page.getByRole("textbox").first();
      await search.fill("137150");
      await page.getByText(/Do not give this to anyone under 16/).waitFor();
      await page.getByRole("button", { name: "اردو", exact: true }).click();
      await page.waitForFunction(() => document.documentElement.dir === "rtl");
      await page.getByText(/۱۶ سال سے کم عمر/).waitFor();
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  }
  console.log(
    "Public routes passed browser checks, including offline pharmacy and Urdu on mobile and desktop.",
  );
} finally {
  await browser?.close();
  server.close();
}
