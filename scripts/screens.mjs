#!/usr/bin/env node
/**
 * Captures review screenshots of routes at desktop / tablet / mobile sizes, at several scroll
 * depths, in dark and light themes, and reports console errors.
 *
 *   node scripts/screens.mjs --base http://localhost:3100 --out ./shots /prototypes/cinematic/ ...
 *   options: --themes dark,light  --stops 0,1,2.2  (stops are multiples of viewport height)
 *            --reduced (emulate prefers-reduced-motion)
 */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return false;
  args.splice(i, 1);
  return true;
};

const base = opt("base", "http://localhost:3100");
const out = opt("out", "./shots");
const themes = opt("themes", "dark").split(",");
const stops = opt("stops", "0").split(",").map(Number);
const only = opt("viewports", "desktop,tablet,mobile").split(",");
const reduced = flag("reduced");
const routes = args.length ? args : ["/"];

const viewports = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 1 },
  tablet: { width: 834, height: 1112, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
  mobile: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
let failures = 0;

for (const route of routes) {
  for (const [vpName, vp] of Object.entries(viewports)) {
    if (!only.includes(vpName)) continue;
    for (const theme of themes) {
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: vp.deviceScaleFactor,
        isMobile: vp.isMobile ?? false,
        hasTouch: vp.hasTouch ?? false,
        reducedMotion: reduced ? "reduce" : "no-preference",
      });
      await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
      const page = await ctx.newPage();
      const errors = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.goto(base + route, { waitUntil: "networkidle" });
      await page.waitForTimeout(2600);
      const slug = route.replace(/\//g, "_").replace(/^_|_$/g, "") || "home";
      for (const s of stops) {
        await page.evaluate((y) => window.scrollTo(0, y), Math.round(s * vp.height));
        await page.waitForTimeout(s === 0 ? 0 : 1300);
        const file = path.join(out, `${slug}--${vpName}--${theme}--${String(s).replace(".", "_")}${reduced ? "--reduced" : ""}.png`);
        await page.screenshot({ path: file });
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 0) errors.push(`Horizontal overflow: ${overflow}px`);
      if (errors.length) {
        failures++;
        console.log(`✗ ${route} [${vpName}/${theme}]\n  ${errors.join("\n  ")}`);
      } else console.log(`✓ ${route} [${vpName}/${theme}]`);
      await ctx.close();
    }
  }
}
await browser.close();
process.exit(failures ? 1 : 0);
