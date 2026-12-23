// Prerequisite for standalone headless rendering: `playwright` (or set PLAYWRIGHT_MODULE / PLAYWRIGHT_CHANNEL).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const iconsDir = path.join(root, 'extension', 'icons');
const outDir = path.join(root, 'store-assets');
fs.mkdirSync(iconsDir, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2563eb"/>
      <stop offset="100%" stop-color="#0ea5e9"/>
    </linearGradient>
  </defs>
  <rect x="6" y="6" width="116" height="116" rx="28" fill="url(#bg)"/>
  <path d="M64 22 L98 35 V62 C98 84 83 101 64 108 C45 101 30 84 30 62 V35 L64 22 Z" fill="#ffffff" fill-opacity="0.18" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="64" cy="62" r="22" fill="none" stroke="#ffffff" stroke-width="5"/>
  <path d="M54 62 L61 69 L75 54" fill="none" stroke="#a7f3d0" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const iconDataUrl = `data:image/svg+xml;base64,${Buffer.from(iconSvg).toString('base64')}`;

const iconHtml = (size) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:${size}px;height:${size}px;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden}
img{width:${size}px;height:${size}px;display:block}
</style></head><body><img src="${iconDataUrl}"/></body></html>`;

const baseCss = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    color: #0f172a;
    -webkit-font-smoothing: antialiased;
    overflow: hidden;
  }
  .canvas {
    width: 1280px;
    height: 800px;
    background: radial-gradient(circle at 12% 18%, #e0f2fe 0%, #f4f8ff 42%, #ffffff 100%);
    position: relative;
    overflow: hidden;
  }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .brand-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 14px;
    border-radius: 999px;
    background: rgba(37, 99, 235, 0.1);
    color: #1d4ed8;
    font-size: 15px;
    font-weight: 700;
    margin-bottom: 20px;
  }
  .brand-pill img { width: 22px; height: 22px; border-radius: 6px; }
  h1 { font-size: 54px; line-height: 1.08; font-weight: 800; letter-spacing: -0.03em; color: #0f172a; }
  h1 .accent { color: #2563eb; }
  .lead { margin-top: 18px; font-size: 20px; line-height: 1.55; color: #475569; }
  .chips { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 26px; }
  .chip {
    background: #ffffff;
    border: 1px solid #dbe4f0;
    padding: 9px 15px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 700;
    color: #1e293b;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
  }
  .card {
    background: #ffffff;
    border: 1px solid #dbe4f0;
    border-radius: 20px;
    box-shadow: 0 24px 60px rgba(15, 23, 42, 0.10), 0 4px 16px rgba(37, 99, 235, 0.06);
  }
`;

const slide1Html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCss}
.s1 { display: grid; grid-template-columns: 1.06fr 0.94fr; align-items: center; padding: 0 72px; gap: 52px; }
.popup { width: 468px; padding: 20px; }
.p-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; border-bottom: 1px solid #e2e8f0; }
.p-brand { display: flex; align-items: center; gap: 9px; font-weight: 800; font-size: 16px; }
.p-brand img { width: 26px; height: 26px; border-radius: 7px; }
.p-badge { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; }
.hero { display: grid; grid-template-columns: auto 1fr; gap: 16px; align-items: center; margin-top: 14px; padding: 16px; border-radius: 14px; background: #f8fbff; border: 1px solid #dbe4f0; }
.ring { width: 82px; height: 82px; border-radius: 50%; border: 6px solid #059669; background: #ecfdf5; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.ring b { font-size: 28px; color: #091b36; line-height: 1; }
.ring span { font-size: 11px; font-weight: 700; color: #047857; margin-top: 2px; }
.ip { font-size: 21px; font-weight: 800; color: #091b36; }
.loc { font-size: 13px; color: #475569; font-weight: 600; margin-top: 3px; }
.pills { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.pill { padding: 3px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 700; }
.g { background: #dcfce7; color: #166534; }
.b { background: #dbeafe; color: #1e40af; }
.env { margin-top: 14px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.e-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 9px 10px; }
.e-box small { display: block; font-size: 11px; color: #64748b; font-weight: 700; }
.e-box strong { display: block; font-size: 12.5px; color: #15803d; margin-top: 3px; }
.sc { margin-top: 12px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.sc-r { display: flex; justify-content: space-between; align-items: center; background: #f8fafc; border: 1px solid #e2e8f0; padding: 8px 10px; border-radius: 9px; font-size: 12.5px; font-weight: 700; }
.acts { margin-top: 14px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.act { text-align: center; padding: 9px; border-radius: 9px; border: 1px solid #cbd5e1; font-size: 12.5px; font-weight: 700; color: #0f172a; }
</style></head><body>
<div class="canvas s1">
  <div>
    <div class="brand-pill"><img src="${iconDataUrl}"/> IP Purity Check by IPCrazy</div>
    <h1>Instant Exit IP <span class="accent">Purity Audit</span> in Your Toolbar</h1>
    <p class="lead">Check exit IP purity score, native vs. broadcast ISP status, ASN/RDAP registration, DNSBL blacklists, WebRTC leaks, and timezone alignment in one click.</p>
    <div class="chips">
      <div class="chip">0–100 Purity Score</div>
      <div class="chip">Native vs Broadcast ISP</div>
      <div class="chip">WebRTC &amp; Timezone Check</div>
      <div class="chip">Zero Tracking · MIT</div>
    </div>
  </div>
  <div class="card popup">
    <div class="p-head">
      <div class="p-brand"><img src="${iconDataUrl}"/> IP Purity Check</div>
      <div class="p-badge">Sample UI · US Grade A</div>
    </div>
    <div class="hero">
      <div class="ring"><b>96</b><span>Grade A</span></div>
      <div>
        <div class="ip mono">203.0.113.19</div>
        <div class="loc">[US] Los Angeles, California</div>
        <div class="pills">
          <span class="pill g">Native IP</span>
          <span class="pill b">Carrier Residential</span>
          <span class="pill g">DNSBL Clean (0/16)</span>
        </div>
      </div>
    </div>
    <div class="env">
      <div class="e-box"><small>WEBRTC</small><strong>✓ No public leak</strong></div>
      <div class="e-box"><small>TIMEZONE</small><strong>✓ Matched</strong></div>
      <div class="e-box"><small>LANGUAGE</small><strong>✓ Matched</strong></div>
    </div>
    <div class="sc">
      <div class="sc-r"><span>E-Commerce</span><span class="pill g">Good</span></div>
      <div class="sc-r"><span>AI Workspaces</span><span class="pill g">Good</span></div>
      <div class="sc-r"><span>Ad Verification</span><span class="pill g">Good</span></div>
      <div class="sc-r"><span>Data Collection</span><span class="pill g">Good</span></div>
    </div>
    <div class="acts">
      <div class="act">Export Card PNG</div>
      <div class="act">Copy Report</div>
    </div>
  </div>
</div>
</body></html>`;

const slide2Html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCss}
.s2 { padding: 54px 72px; display: flex; flex-direction: column; }
.s2 h1 { font-size: 46px; }
.grid { margin-top: 34px; display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
.box { padding: 26px 28px; }
.box h2 { font-size: 21px; font-weight: 800; margin-bottom: 16px; color: #091b36; }
.row { display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; border-radius: 10px; background: #f8fafc; border: 1px solid #e2e8f0; margin-bottom: 10px; font-size: 14px; }
.row b { color: #0f172a; }
.ok { color: #047857; font-weight: 700; }
.warn { color: #b45309; font-weight: 700; }
.bad { color: #b91c1c; font-weight: 700; }
</style></head><body>
<div class="canvas s2">
  <div class="brand-pill"><img src="${iconDataUrl}"/> Multi-Source Verification · Sample Data</div>
  <h1>Cross-Check <span class="accent">3 GeoIP Sources + Live RDAP</span></h1>
  <p class="lead">Spot broadcast IPs, datacenter ASNs, and DNSBL hits immediately—plus compare up to 10 recent checks side by side.</p>
  <div class="grid">
    <div class="card box">
      <h2>Multi-Source GeoIP &amp; RDAP Alignment</h2>
      <div class="row"><b>GeoIP Source 1 (ip-api)</b><span class="ok">US · Los Angeles · AS7922</span></div>
      <div class="row"><b>GeoIP Source 2 (ipwho)</b><span class="ok">US · Los Angeles · AS7922</span></div>
      <div class="row"><b>GeoIP Source 3 (ip.sb)</b><span class="ok">US · Los Angeles · AS7922</span></div>
      <div class="row"><b>RIR RDAP Registry</b><span class="ok">ARIN · US · Native Allocation</span></div>
    </div>
    <div class="card box">
      <h2>Recent Check History (Compare Nodes)</h2>
      <div class="row"><span class="mono"><b>203.0.113.19</b> · US · Residential</span><span class="ok">96 · Grade A</span></div>
      <div class="row"><span class="mono"><b>198.51.100.42</b> · JP · Commercial ISP</span><span class="ok">88 · Grade B</span></div>
      <div class="row"><span class="mono"><b>192.0.2.88</b> · DE · Broadcast ISP</span><span class="warn">68 · Grade C</span></div>
      <div class="row"><span class="mono"><b>198.51.100.99</b> · SG · Datacenter</span><span class="bad">34 · Grade D</span></div>
    </div>
  </div>
</div>
</body></html>`;

const slide3Html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCss}
.s3 { display: grid; grid-template-columns: 0.95fr 1.05fr; align-items: center; padding: 0 72px; gap: 52px; }
.bullets { margin-top: 26px; display: flex; flex-direction: column; gap: 13px; }
.bullet { display: flex; align-items: center; gap: 12px; font-size: 17px; font-weight: 600; color: #334155; }
.ic { width: 26px; height: 26px; border-radius: 8px; background: #eff6ff; color: #2563eb; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; }
.share-mock { padding: 26px; }
.sm-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
.sm-pill { background: #2563eb; color: #fff; padding: 6px 14px; border-radius: 999px; font-size: 13px; font-weight: 700; }
.sm-grid { display: grid; grid-template-columns: auto 1fr; gap: 20px; align-items: center; }
.sm-ring { width: 96px; height: 96px; border-radius: 50%; border: 7px solid #059669; background: #ecfdf5; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.sm-ring b { font-size: 32px; color: #091b36; }
.sm-ring span { font-size: 12px; font-weight: 700; color: #047857; }
.sm-cards { margin-top: 18px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.sm-c { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px; }
.sm-c small { display: block; font-size: 10.5px; color: #64748b; font-weight: 700; }
.sm-c strong { display: block; font-size: 13.5px; color: #0f172a; margin-top: 4px; }
.sm-foot { margin-top: 16px; font-size: 12px; color: #64748b; font-weight: 600; }
</style></head><body>
<div class="canvas s3">
  <div>
    <h1>Export Clean <span class="accent">Audit Cards</span> in 1 Click</h1>
    <p class="lead">Share clear PNG purity reports or plain-text summaries with QA, ops, and engineering teammates in one click.</p>
    <div class="bullets">
      <div class="bullet"><span class="ic">✓</span> Instant PNG card &amp; text report copy</div>
      <div class="bullet"><span class="ic">✓</span> Minimal permissions (no page reading)</div>
      <div class="bullet"><span class="ic">✓</span> Full 8-language UI &amp; MIT open source</div>
    </div>
  </div>
  <div class="card share-mock">
    <div class="sm-top">
      <span class="sm-pill">IP Purity Check · IPCrazy</span>
      <span class="mono" style="font-size:12px;color:#64748b">Sample Data · 2026-12-23 UTC</span>
    </div>
    <div class="sm-grid">
      <div class="sm-ring"><b>96</b><span>Grade A</span></div>
      <div>
        <div class="mono" style="font-size:26px;font-weight:800">203.0.113.19</div>
        <div style="font-size:15px;color:#334155;font-weight:600;margin-top:4px">US · Los Angeles, California</div>
        <div style="font-size:13px;color:#64748b;margin-top:4px">Native Residential ISP · AS7922 · DNSBL 0/16</div>
      </div>
    </div>
    <div class="sm-cards">
      <div class="sm-c"><small>RDAP</small><strong>US Native</strong></div>
      <div class="sm-c"><small>WEBRTC</small><strong style="color:#047857">No Leak</strong></div>
      <div class="sm-c"><small>TIMEZONE</small><strong style="color:#047857">Matched</strong></div>
      <div class="sm-c"><small>LANGUAGE</small><strong style="color:#047857">Matched</strong></div>
    </div>
    <div class="sm-foot">Checked by IP Purity Check · ipcrazy.com/tools/ip-purity-check</div>
  </div>
</div>
</body></html>`;

const promoSmallHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:440px;height:280px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:radial-gradient(circle at 15% 15%,#e0f2fe 0%,#eff6ff 50%,#ffffff 100%);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:24px;color:#0f172a}
.logo{width:70px;height:70px;border-radius:18px;background:#fff;box-shadow:0 12px 28px rgba(37,99,235,.16);display:flex;align-items:center;justify-content:center;margin-bottom:14px}
.logo img{width:56px;height:56px;border-radius:12px}
h1{font-size:25px;font-weight:800;letter-spacing:-.02em}
p{margin-top:7px;font-size:13.5px;color:#475569;font-weight:600}
.badges{margin-top:15px;display:flex;gap:7px}
.b{background:#2563eb;color:#fff;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px}
.b.s{background:#fff;color:#1d4ed8;border:1px solid #bfdbfe}
</style></head><body>
  <div class="logo"><img src="${iconDataUrl}"/></div>
  <h1>IP Purity Check</h1>
  <p>Exit IP Score · Native/ISP · WebRTC Audit</p>
  <div class="badges">
    <span class="b">0–100 Score</span>
    <span class="b s">ASN &amp; RDAP</span>
    <span class="b s">8 Languages</span>
  </div>
</body></html>`;

const promoMarqueeHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1400px;height:560px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:radial-gradient(circle at 12% 20%,#e0f2fe 0%,#eff6ff 45%,#ffffff 100%);color:#0f172a;display:grid;grid-template-columns:1.12fr 0.88fr;align-items:center;padding:0 72px;gap:48px;overflow:hidden}
.pill{display:inline-flex;align-items:center;gap:10px;padding:8px 16px;border-radius:999px;background:rgba(37,99,235,.1);color:#1d4ed8;font-size:15px;font-weight:700;margin-bottom:18px}
.pill img{width:22px;height:22px;border-radius:6px}
h1{font-size:50px;line-height:1.08;font-weight:800;letter-spacing:-.03em}
h1 span{color:#2563eb}
.lead{margin-top:16px;font-size:19px;line-height:1.5;color:#475569;max-width:650px}
.chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}
.chip{background:#fff;border:1px solid #dbe4f0;padding:8px 14px;border-radius:10px;font-size:14px;font-weight:700;color:#1e293b}
.card{background:#fff;border:1px solid #dbe4f0;border-radius:20px;padding:24px;box-shadow:0 24px 60px rgba(15,23,42,.10)}
.top{display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1px solid #e2e8f0}
.b-row{display:flex;align-items:center;gap:10px;font-weight:800;font-size:16px}
.b-row img{width:26px;height:26px;border-radius:7px}
.tag{background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700}
.hero{margin-top:16px;display:grid;grid-template-columns:auto 1fr;gap:18px;align-items:center;padding:16px;border-radius:14px;background:#f8fbff;border:1px solid #dbe4f0}
.ring{width:88px;height:88px;border-radius:50%;border:6px solid #059669;background:#ecfdf5;display:flex;flex-direction:column;align-items:center;justify-content:center}
.ring b{font-size:30px;color:#091b36}
.ring span{font-size:11.5px;font-weight:700;color:#047857}
.mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.p-list{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.p{font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px}
.g{background:#dcfce7;color:#166534}.bl{background:#dbeafe;color:#1e40af}
.env{margin-top:14px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.eb{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:9px 10px}
.eb small{display:block;font-size:10.5px;color:#64748b;font-weight:700}
.eb strong{display:block;font-size:12.5px;color:#15803d;margin-top:3px}
</style></head><body>
  <div>
    <div class="pill"><img src="${iconDataUrl}"/> Manifest V3 · Open Source (MIT)</div>
    <h1>IP Purity Check <span>by IPCrazy</span></h1>
    <p class="lead">One-click exit IP purity score, native vs. broadcast ISP classification, ASN/RDAP verification, DNSBL blacklist scan, WebRTC leak &amp; timezone audit.</p>
    <div class="chips">
      <div class="chip">Live Country Badge</div>
      <div class="chip">Native vs Broadcast</div>
      <div class="chip">WebRTC &amp; Timezone</div>
      <div class="chip">PNG Share Cards</div>
      <div class="chip">8 Languages</div>
    </div>
  </div>
  <div class="card">
    <div class="top">
      <div class="b-row"><img src="${iconDataUrl}"/> IP Purity Check</div>
      <div class="tag">Sample Data · Minimal Permissions</div>
    </div>
    <div class="hero">
      <div class="ring"><b>96</b><span>Grade A</span></div>
      <div>
        <div class="mono" style="font-size:22px;font-weight:800">203.0.113.19</div>
        <div style="font-size:13.5px;color:#475569;font-weight:600;margin-top:3px">[US] Los Angeles, California · AS7922</div>
        <div class="p-list">
          <span class="p g">Native IP</span>
          <span class="p bl">Carrier Residential</span>
          <span class="p g">DNSBL 0/16 Clean</span>
        </div>
      </div>
    </div>
    <div class="env">
      <div class="eb"><small>WEBRTC</small><strong>✓ No public leak</strong></div>
      <div class="eb"><small>TIMEZONE</small><strong>✓ Matched</strong></div>
      <div class="eb"><small>LANGUAGE</small><strong>✓ Matched</strong></div>
    </div>
  </div>
</body></html>`;

const jobs = [
  { name: 'icon16.png', dir: iconsDir, html: iconHtml(16), width: 16, height: 16 },
  { name: 'icon32.png', dir: iconsDir, html: iconHtml(32), width: 32, height: 32 },
  { name: 'icon48.png', dir: iconsDir, html: iconHtml(48), width: 48, height: 48 },
  { name: 'icon128.png', dir: iconsDir, html: iconHtml(128), width: 128, height: 128 },
  { name: 'icon300-edge.png', dir: outDir, html: iconHtml(300), width: 300, height: 300 },
  { name: 'slide-1-purity-audit.png', dir: outDir, html: slide1Html, width: 1280, height: 800 },
  { name: 'slide-2-multisource-history.png', dir: outDir, html: slide2Html, width: 1280, height: 800 },
  { name: 'slide-3-share-card.png', dir: outDir, html: slide3Html, width: 1280, height: 800 },
  { name: 'promo-small-440x280.png', dir: outDir, html: promoSmallHtml, width: 440, height: 280 },
  { name: 'promo-marquee-1400x560.png', dir: outDir, html: promoMarqueeHtml, width: 1400, height: 560 },
];

const onlyToken = process.argv.find((a) => a === '--only' || a.startsWith('--only='));
let selectedJobs = jobs;
if (onlyToken !== undefined) {
  const onlyArg = onlyToken.startsWith('--only=') ? onlyToken.slice(7).trim() : '';
  if (!onlyArg) throw new Error('Expected non-empty value for --only=<substring>');
  selectedJobs = jobs.filter((j) => j.name.includes(onlyArg));
  if (selectedJobs.length === 0) {
    throw new Error(`No matching asset for --only=${onlyArg}`);
  }
}

const rawPwPath = process.env.PLAYWRIGHT_MODULE || 'playwright';
const pwModulePath = path.isAbsolute(rawPwPath)
  ? pathToFileURL(rawPwPath).href
  : rawPwPath;
const pwMod = await import(pwModulePath);
const chromium = pwMod.chromium || pwMod.default?.chromium;
if (!chromium) throw new Error(`Could not resolve chromium from ${pwModulePath}`);

const launchOpts = { headless: true };
if (process.env.PLAYWRIGHT_CHANNEL) launchOpts.channel = process.env.PLAYWRIGHT_CHANNEL;
if (process.env.PLAYWRIGHT_EXECUTABLE_PATH) {
  launchOpts.executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH;
}

const browser = await chromium.launch(launchOpts);
try {
  for (const job of selectedJobs) {
    const page = await browser.newPage({
      viewport: { width: job.width, height: job.height },
      deviceScaleFactor: 1,
    });
    await page.setContent(job.html, { waitUntil: 'load' });
    const outPath = path.join(job.dir, job.name);
    await page.screenshot({ path: outPath });
    await page.close();
    console.log('RENDERED', job.name, fs.statSync(outPath).size, 'bytes');
  }
} finally {
  await browser.close();
}
