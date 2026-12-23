# IP Purity Check by IPCrazy — Official Chrome Extension (Manifest V3)

Inspect your active exit IP purity score (`0–100`, Grade `A–D`), native vs. broadcast ISP allocation, ASN & live RIR RDAP records, DNSBL blacklist status, client-side WebRTC leak checks, and browser timezone/language alignment in one click—directly from the Chrome toolbar.

- **Free Web Version**: [ipcrazy.com/tools/ip-purity-check](https://ipcrazy.com/tools/ip-purity-check)
- **Companion Proxy Switcher**: [IPCrazy Proxy on Chrome Web Store](https://chromewebstore.google.com/detail/ipcrazy-proxy/gconplafmabijincjjiocmlkbgilenoh)
- **License**: MIT (100% open source, unobfuscated ES modules, minimal permissions)

## Features

- **Live Toolbar Badge (Opt-In)**: Optionally enable 5-minute background refresh (disabled by default) to display your active exit country code (`US`, `JP`, `DE`…) colored by purity grade (`A/B` green, `C` amber, `D` red).
- **0–100 Purity Score & Classification**: Detects `Native IP` vs. `Broadcast IP` vs. `Geo Drift`, `Carrier Residential` vs. `Commercial ISP` vs. `Datacenter`, and multi-zone DNSBL listings.
- **3-Source GeoIP + Live RIR RDAP**: Cross-checks three GeoIP providers alongside live RDAP allocation data.
- **Local Browser Environment Audit**: Runs local WebRTC ICE candidate probing (`RTCPeerConnection`) plus timezone & language alignment checks.
- **Any-IP Lookup & 10-Item History**: Inspect any public IPv4, IPv6, or domain and compare your last 10 checks locally.
- **1-Click PNG Share Card & Plain-Text Export**: Export clean `1200×630` audit cards for QA and operations teams.
- **Minimal Permissions & Transparent Privacy**: Only requests `storage`, `alarms`, and `https://ipcrazy.com/*` (zero `<all_urls>`, zero content scripts, zero tracking SDKs). Lookups use `POST` JSON bodies (no IP/domain in URL query strings); backend transiently queries GeoIP/RDAP/DNSBL providers, and self-IP WebRTC checks use Google's public STUN server (`stun:stun.l.google.com:19302`). See [ipcrazy.com/privacy-policy](https://ipcrazy.com/privacy-policy).
- **8-Language UI**: English, 简体中文, 日本語, 한국어, Deutsch, Français, Español, and Português.

## Local Development & Testing

```bash
# Run unit & manifest validation tests (Node 18+)
npm test

# Build deterministic Chrome Web Store / Edge Add-ons ZIP
npm run build
```

## License

MIT © [IPCrazy](https://ipcrazy.com)
