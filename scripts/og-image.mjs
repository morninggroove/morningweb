// Renders the default share image (public/og.png, 1200 × 630) in the site's fonts and colours.
// Used for pages without their own poster or photo. Re-run after changing the slogan:
//   npm run og
import { chromium } from "@playwright/test";

const html = `<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=IBM+Plex+Mono:wght@500&display=swap" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; background: #080808; color: #f5f5f2; overflow: hidden;
         position: relative; font-family: "IBM Plex Mono", monospace; }
  .sun { position: absolute; width: 560px; height: 560px; border-radius: 50%; right: -120px; top: 150px;
         background: radial-gradient(circle at 50% 50%, #ff5a1f 0%, #ff5a1f 55%, rgba(255,90,31,0) 72%); }
  .w { position: absolute; inset: 64px 72px; display: flex; flex-direction: column; justify-content: space-between; }
  .m { font-size: 22px; letter-spacing: .14em; text-transform: uppercase; display: flex; align-items: center; gap: 14px; }
  .dot { width: 14px; height: 14px; border-radius: 50%; background: #ff5a1f; }
  h1 { font-family: Anton, Impact, sans-serif; font-weight: 400; text-transform: uppercase;
       font-size: 150px; line-height: .9; letter-spacing: -.01em; }
  .ol { color: transparent; -webkit-text-stroke: 2px #f5f5f2; }
  .mu { color: #8a867c; }
</style></head><body>
<div class="sun"></div>
<div class="w">
  <div class="m"><span class="dot"></span>Morning Groove</div>
  <h1>A new day.<br><span class="ol">A new energy.</span></h1>
  <div class="m mu">Music · People · Places · Energy — Georgia</div>
</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/og.png" });
await browser.close();
console.log("Wrote public/og.png");
