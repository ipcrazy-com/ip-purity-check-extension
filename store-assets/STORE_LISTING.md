# Chrome Web Store & Edge Add-ons Submission Kit — IP Purity Check by IPCrazy

Ready-to-paste copy, 8-locale ASO listings, minimal-permission justifications, and Featured Badge nomination text for **IP Purity Check by IPCrazy** (`v1.0.0`).

---

## 1. Core Store Listing Fields (English Default)

- **Name (48/75 chars)**: `IP Purity Check by IPCrazy — My IP, ASN & WebRTC`
- **Short Summary (120/132 chars)**:
  > Check exit IP purity score, native vs broadcast ISP, ASN/RDAP, DNSBL blacklist, WebRTC leak & timezone match in 1 click.
- **Category**: `Tools` (or `Developer Tools`)
- **Official URL**: `https://ipcrazy.com`
- **Homepage URL**: `https://ipcrazy.com/tools/ip-purity-check`
- **Support URL**: `https://docs.ipcrazy.com`
- **Privacy Policy URL**: `https://ipcrazy.com/privacy-policy`

---

## 2. Full Description (English)

Inspect your current exit IP purity score, native vs. broadcast ISP allocation, ASN & RIR RDAP ownership, DNSBL blacklist status, WebRTC leak exposure, and browser timezone/language alignment in one click—directly from the Chrome toolbar.

Built natively on **Manifest V3**, **MIT open source**, with **minimal permissions** (never reads or injects scripts into third-party web pages) and **zero account required**. Ideal for localization QA, ad verification, SEO/SERP checks, cross-border e-commerce operations, and network troubleshooting.

### Key Features

• **Live Toolbar Country & Grade Badge (Opt-In)**: Optionally enable 5-minute periodic refresh to display your active exit country code (`US`, `JP`, `DE`…) colored by purity grade (`A/B` green, `C` amber, `D` red) right on the toolbar icon—disabled by default until you opt in.
• **0–100 IP Purity Score & Classification**: Instantly inspect `Native IP` vs. `Broadcast IP` vs. `Geo Drift`, and `Carrier Residential` vs. `Commercial ISP` vs. `Datacenter` network classification.
• **3-Source GeoIP + Live RIR RDAP Cross-Check**: Compare three GeoIP providers alongside live RDAP allocation records to spot location drift immediately.
• **DNSBL Blacklist Scan & B2B Scenario Readiness**: Check multi-zone DNSBL listings and scenario readiness for E-Commerce, AI Workspaces, Ad Verification, and Data Collection.
• **Client-Side WebRTC, Timezone & Language Audit**: Detect local/public WebRTC ICE candidate mismatches and verify browser timezone/language alignment locally in your browser.
• **Any-IP Lookup & 10-Item Comparison History**: Paste any public IPv4, IPv6, or domain for instant auditing and compare your last 10 checks locally.
• **1-Click PNG Share Card & Plain-Text Export**: Generate clean audit cards to share with QA and ops teams.
• **Minimal Permissions & Transparent Diagnostics**: Only requests `storage`, `alarms`, and `https://ipcrazy.com/*`. Inspection history and settings stay on your device (`chrome.storage.local`) with zero third-party tracking SDKs. On-demand lookups send a `POST` request with a JSON body (never placing targets in URL query strings) to IPCrazy's diagnostic API, which transiently queries GeoIP, RIR RDAP, and DNSBL providers; self-IP audits also run a browser WebRTC probe against Google's public STUN server (`stun:stun.l.google.com:19302`). Full MIT source code is available on GitHub.

---

## 3. Localized Store Listings (7 Additional Languages)

### 简体中文 (`zh_CN`)
- **Name**: `IP 纯净度体检 by IPCrazy — 查出口 IP、原生度与 WebRTC`
- **Summary**: `一键查看当前出口 IP 纯净度评分、原生/广播与家宽/机房属性、多库定位、DNSBL 黑名单、WebRTC 与时区一致性。`
- **Description**:
  在 Chrome 工具栏一键查看当前出口 IP 纯净度评分（0–100 / A–D 等级）、原生/广播归属、家宽住宅/商业 ISP/机房分类、多库 GeoIP 与 RDAP 交叉验证、DNSBL 黑名单以及浏览器本地 WebRTC 与时区/语言一致性。

  原生 Manifest V3、MIT 开源、极简权限（不读取任何第三方网页内容）、免注册直接使用，专为海外本地化 QA、广告核验、SEO 监测与跨境电商运营打造。

  • **工具栏实时国家与等级角标**：无需反复打开网页，图标上直接显示出口国家码与纯净度色标（可开关每 5 分钟自动刷新）。
  • **原生度 & 机房属性一眼判定**：同步交叉比对 3 个 GeoIP 源与实时 RIR RDAP 记录，快速识别广播 IP 与数据中心段。
  • **浏览器本地 WebRTC / 时区 / 语言核对**：弹窗内本地检测 WebRTC 候选地址及浏览器时区、语言是否与出口地区一致。
  • **任意 IP/域名查询 + 最近 10 次历史对比 + 一键导出 PNG 体检图**：轻松导出清爽无广告的体检卡片发给团队或客户。
  • **极简权限与隐私优先**：仅申请 `storage`、`alarms` 与 `https://ipcrazy.com/*`，历史记录保存在设备本地，无任何第三方追踪 SDK。

### 日本語 (`ja`)
- **Name**: `IP Purity Check by IPCrazy — IP純度・ASN・WebRTC確認`
- **Summary**: `出口 IP の純度スコア、ネイティブ/ISP/DC 判定、ASN・RDAP、DNSBL ブラックリスト、WebRTC とタイムゾーン整合性をワンクリック確認。`
- **Description**:
  Chrome ツールバーから現在の出口 IP 純度スコア（0–100 / A–D）、ネイティブ/ブロードキャスト判定、住宅回線/商用 ISP/DC 区分、複数 GeoIP・RDAP 照合、DNSBL ブラックリスト、WebRTC およびタイムゾーン整合性をワンクリックで確認できる MIT オープンソースの Manifest V3 拡張機能です。最小権限（第三者ページ読み取りなし）、アカウント不要、PNG 診断カード出力対応。

### 한국어 (`ko`)
- **Name**: `IP Purity Check by IPCrazy — IP 순도·ASN·WebRTC 검사`
- **Summary**: `출구 IP 순도 점수, 네이티브/ISP/데이터센터 분류, ASN·RDAP, DNSBL 블랙리스트, WebRTC 및 시간대 일치 여부를 원클릭으로 확인하세요.`
- **Description**:
  Chrome 툴바에서 현재 출구 IP 순도 점수(0–100 / A–D), 네이티브/브로드캐스트 여부, 가정용/상업용 ISP/데이터센터 분류, 다중 GeoIP·RDAP 비교, DNSBL 블랙리스트, 로컬 WebRTC 및 시간대·언어 일치 여부를 한 번에 확인하는 MIT 오픈소스 Manifest V3 확장 프로그램입니다. 최소 권한(웹페이지 읽기 없음), 계정 불필요, PNG 리포트 카드 저장 지원.

### Deutsch (`de`)
- **Name**: `IP Purity Check by IPCrazy — My IP, ASN & WebRTC`
- **Summary**: `Prüfen Sie Exit-IP-Reinheit, Native/Broadcast-ISP, ASN/RDAP, DNSBL-Blacklist, WebRTC-Leaks und Zeitzonenabgleich mit 1 Klick.`
- **Description**:
  Prüfen Sie Exit-IP-Reinheitswert (0–100 / Note A–D), Native- vs. Broadcast-ISP, ASN/RDAP-Einträge, DNSBL-Listen sowie WebRTC-, Zeitzonen- und Sprachabgleich direkt in der Chrome-Symbolleiste. Natives Manifest V3, MIT Open Source, minimale Berechtigungen ohne Zugriff auf Drittseiten, PNG-Export und 8 Sprachen.

### Français (`fr`)
- **Name**: `IP Purity Check by IPCrazy — Mon IP, ASN & WebRTC`
- **Summary**: `Vérifiez score de pureté IP, FAI natif/broadcast, ASN/RDAP, listes DNSBL, fuites WebRTC et fuseau horaire en 1 clic.`
- **Description**:
  Vérifiez en un clic le score de pureté IP (0–100 / Note A–D), le type de réseau (natif/broadcast, résidentiel/ISP/datacenter), les données GeoIP multi-sources + RDAP, les listes DNSBL et l'audit local WebRTC/fuseau horaire/langue. Manifest V3 natif, open source MIT, permissions minimales sans lecture de pages tierces, export PNG inclus.

### Español (`es`)
- **Name**: `IP Purity Check by IPCrazy — Mi IP, ASN y WebRTC`
- **Summary**: `Verifica pureza de IP, ISP nativo/broadcast, ASN/RDAP, listas DNSBL, fugas WebRTC y zona horaria en 1 clic.`
- **Description**:
  Consulta en un clic la puntuación de pureza de IP (0–100 / Grado A–D), clasificación nativo/broadcast y residencial/ISP/datacenter, verificación GeoIP multifuente + RDAP, listas DNSBL y auditoría local de WebRTC, zona horaria e idioma. Nativo en Manifest V3, código abierto MIT, permisos mínimos sin leer páginas de terceros y exportación de tarjeta PNG.

### Português (`pt_BR`)
- **Name**: `IP Purity Check by IPCrazy — Meu IP, ASN e WebRTC`
- **Summary**: `Verifique pureza de IP, ISP nativo/broadcast, ASN/RDAP, listas DNSBL, vazamento WebRTC e fuso horário em 1 clique.`
- **Description**:
  Verifique com um clique a pontuação de pureza de IP (0–100 / Nota A–D), classificação nativo/broadcast e residencial/ISP/datacenter, GeoIP multifonte + RDAP, listas DNSBL e auditoria local de WebRTC, fuso horário e idioma. Manifest V3 nativo, código aberto MIT, permissões mínimas sem leitura de páginas de terceiros e exportação de cartão PNG.

---

## 4. Permission Justifications (Chrome Web Store Privacy Form)

- **Single Purpose Description**:
  > Inspect the user's current exit IP (or a user-entered IP/domain) for purity score, ASN/RDAP network classification, DNSBL blacklist status, and browser WebRTC/timezone/language alignment, displaying a live country/grade badge on the toolbar icon.
- **`storage`**:
  > Stores the last inspection report, up to 10 local lookup history items, UI language preference, and auto-badge toggle strictly in `chrome.storage.local` on the user's device.
- **`alarms`**:
  > Runs an opt-in (disabled by default) 5-minute periodic refresh only when the user enables the toolbar badge toggle, keeping the toolbar country code and purity grade badge up to date.
- **Host permission (`https://ipcrazy.com/*`)**:
  > Used to send `POST` JSON requests to IPCrazy's first-party network diagnostic endpoint (`https://ipcrazy.com/api/tools/purity`) when the user opens the popup, submits an IP lookup, or explicitly enables periodic badge refresh. To compute each report transiently in memory, IPCrazy's backend queries third-party GeoIP, RIR RDAP, reverse-DNS, and DNSBL lookup providers (`ip-api.com`, `ipwho.is`, `api.ip.sb`, `rdap.org`, and public DNSBL zones). When auditing the user's own exit IP inside the popup, the browser also runs a client-side WebRTC ICE check using Google's public STUN server (`stun:stun.l.google.com:19302`). The extension never reads or injects scripts into third-party websites.
- **Remote code**: `No, I am not using remote code.`
- **Data Usage Disclosure**:
  - Check **Location / Network activity (IP address)** — transmitted via `POST` JSON body to `https://ipcrazy.com/api/tools/purity` (which transiently queries third-party GeoIP/RDAP/DNSBL providers with a 5-minute in-memory cache and zero persistent database logging) and to Google's public STUN server (`stun:stun.l.google.com:19302`) during client-side WebRTC leak checks; never sold, never used for advertising or profiling. Full disclosure published at `https://ipcrazy.com/privacy-policy`.

---

## 5. Graphic Assets

| Asset | File | Dimensions |
| --- | --- | --- |
| Store Icon (CWS) | `extension/icons/icon128.png` | 128 × 128 PNG |
| Store Logo (Edge) | `store-assets/icon300-edge.png` | 300 × 300 PNG |
| Screenshot 1 | `store-assets/slide-1-purity-audit.png` | 1280 × 800 PNG |
| Screenshot 2 | `store-assets/slide-2-multisource-history.png` | 1280 × 800 PNG |
| Screenshot 3 | `store-assets/slide-3-share-card.png` | 1280 × 800 PNG |
| Small Promo Tile | `store-assets/promo-small-440x280.png` | 440 × 280 PNG |
| Marquee Promo Tile | `store-assets/promo-marquee-1400x560.png` | 1400 × 560 PNG |
