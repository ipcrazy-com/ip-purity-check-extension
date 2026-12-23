export const MAX_HISTORY = 10;

const IPV4_RE =
  /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/;
const DOMAIN_RE =
  /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/;

export function canonicalizeIp(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (!s) return '';
  if (IPV4_RE.test(s)) return s;
  if (!s.includes(':')) return s;
  try {
    const parsed = new URL(`http://[${s}]`);
    return parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  } catch {
    return '';
  }
}

export function isValidIpv6(raw) {
  const s = String(raw || '').trim();
  if (!s.includes(':')) return false;
  return Boolean(canonicalizeIp(s));
}

export function normalizeLookupInput(raw) {
  let s = String(raw || '').trim();
  if (!s) return '';
  s = s.replace(/^https?:\/\//i, '');
  s = s.split('/')[0].split('?')[0].split('#')[0];
  if (s.includes('@')) s = s.slice(s.lastIndexOf('@') + 1);
  if (s.startsWith('[') && s.includes(']')) {
    s = s.slice(1, s.indexOf(']'));
  } else if (/^[^:]+:\d{1,5}$/.test(s)) {
    s = s.slice(0, s.lastIndexOf(':'));
  }
  return s.trim();
}

export function isValidLookupTarget(raw) {
  const target = normalizeLookupInput(raw);
  if (!target) return false;
  if (IPV4_RE.test(target)) return true;
  if (isValidIpv6(target)) return true;
  if (DOMAIN_RE.test(target)) return true;
  return false;
}

export function isPrivateIp(rawIp) {
  const s = canonicalizeIp(rawIp);
  if (!s) return true;

  if (IPV4_RE.test(s)) {
    const [a, b, c] = s.split('.').map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 0 && (c === 0 || c === 2)) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19)) ||
      (a === 198 && b === 51 && c === 100) ||
      (a === 203 && b === 0 && c === 113) ||
      a >= 224
    );
  }

  if (s.includes(':')) {
    if (s === '::' || s === '::1') return true;
    if (s.startsWith('::ffff:')) {
      const rest = s.slice(7);
      if (IPV4_RE.test(rest)) return isPrivateIp(rest);
      // URL canonicalizes ::ffff:192.168.1.1 -> ::ffff:c0a8:101
      const hexParts = rest.split(':');
      if (hexParts.length === 2) {
        const hi = parseInt(hexParts[0], 16);
        const lo = parseInt(hexParts[1], 16);
        if (!Number.isNaN(hi) && !Number.isNaN(lo)) {
          const v4 = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
          return isPrivateIp(v4);
        }
      }
      return true;
    }
    if (s.startsWith('2001:db8:')) return true;
    if (s.startsWith('3fff:')) {
      if (s.startsWith('3fff::')) return true;
      const second = s.split(':')[1] || '';
      const val = parseInt(second, 16);
      if (!second || (!Number.isNaN(val) && val <= 0x0fff)) return true;
    }
    if (s.startsWith('fe8') || s.startsWith('fe9') || s.startsWith('fea') || s.startsWith('feb')) {
      return true;
    }
    if (s.startsWith('fc') || s.startsWith('fd') || s.startsWith('ff')) {
      return true;
    }
    return false;
  }

  return true;
}

export function extractIpsFromSdpCandidate(candidateStr) {
  const text = String(candidateStr || '');
  const found = [];
  const ipv4Matches = text.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) || [];
  for (const ip of ipv4Matches) {
    if (IPV4_RE.test(ip) && !found.includes(ip)) found.push(ip);
  }
  const tokens = text.split(/\s+/);
  for (const tok of tokens) {
    if (tok.includes(':') && tok.split(':').length >= 3) {
      const canon = canonicalizeIp(tok);
      if (canon && !found.includes(canon)) found.push(canon);
    }
  }
  return found;
}

export function classifyWebRtcResult(discoveredIps, exitIp, opts = {}) {
  const complete = opts.complete !== false;
  const normalizedExit = canonicalizeIp(exitIp);
  const unique = [
    ...new Set((discoveredIps || []).map((x) => canonicalizeIp(x)).filter(Boolean)),
  ];
  const publicIps = unique.filter((ip) => !isPrivateIp(ip));
  const localIps = unique.filter((ip) => isPrivateIp(ip));

  if (publicIps.length > 0 && !normalizedExit) {
    return { status: 'unknown', publicIps, localIps, leakedPublic: [] };
  }

  const leakedPublic = publicIps.filter((ip) => ip !== normalizedExit);
  if (leakedPublic.length > 0) {
    return { status: 'leak', publicIps, localIps, leakedPublic };
  }
  if (localIps.length > 0) {
    return { status: 'local_only', publicIps, localIps, leakedPublic: [] };
  }
  if (publicIps.length === 0) {
    // Without at least one matched public candidate, WebRTC probing is inconclusive rather than proven clean
    return { status: 'inconclusive', publicIps, localIps, leakedPublic: [] };
  }
  return { status: 'clean', publicIps, localIps, leakedPublic: [] };
}

export function gradeMeta(grade, networkClass) {
  const g = String(grade || 'B').toUpperCase();
  if (g === 'A') return { grade: 'A', color: '#059669', bg: '#ecfdf5', tone: 'good' };
  if (g === 'B') return { grade: 'B', color: '#16a34a', bg: '#f0fdf4', tone: 'good' };
  if (g === 'C') return { grade: 'C', color: '#d97706', bg: '#fffbeb', tone: 'warn' };
  return {
    grade: networkClass === 'datacenter' ? 'D' : g,
    color: '#dc2626',
    bg: '#fef2f2',
    tone: 'bad',
  };
}

export function badgeForReport(report) {
  if (!report || !report.geo) {
    return { text: '--', color: '#64748b' };
  }
  const cc = String(report.geo.countryCode || '').toUpperCase().slice(0, 2);
  const meta = gradeMeta(report.grade, report.networkClass);
  return {
    text: cc || String(report.grade || '--').slice(0, 2),
    color: meta.color,
  };
}

export function formatRdapSummary(rdap) {
  if (!rdap || !rdap.ok) return { countryCode: '--', detail: '' };
  const countryCode = rdap.countryCode || '--';
  const detail = [rdap.rir, rdap.countryCode, rdap.netName || rdap.cidr]
    .filter(Boolean)
    .join(' · ');
  return { countryCode, detail };
}

export function evaluateTimezoneMatch(browserTz, exitTz) {
  const b = String(browserTz || '').trim();
  const e = String(exitTz || '').trim();
  if (!b || !e) return { status: 'unknown', browserTz: b, exitTz: e };
  if (b.toLowerCase() === e.toLowerCase()) {
    return { status: 'match', browserTz: b, exitTz: e };
  }
  return { status: 'mismatch', browserTz: b, exitTz: e };
}

const COUNTRY_PRIMARY_LANGS = {
  US: ['en'], GB: ['en'], CA: ['en', 'fr'], AU: ['en'], NZ: ['en'], IE: ['en'],
  SG: ['en', 'zh'], HK: ['zh', 'en'], TW: ['zh'], CN: ['zh'],
  JP: ['ja'], KR: ['ko'], DE: ['de'], AT: ['de'], CH: ['de', 'fr', 'it'],
  FR: ['fr'], ES: ['es'], MX: ['es'], AR: ['es'], CO: ['es'], CL: ['es'],
  BR: ['pt'], PT: ['pt'], IT: ['it'], NL: ['nl'], PL: ['pl'], RU: ['ru'],
  TR: ['tr'], VN: ['vi'], TH: ['th'], ID: ['id'], MY: ['ms', 'en', 'zh'],
  IN: ['en', 'hi'], PH: ['en', 'tl'], SE: ['sv'], NO: ['nb', 'no'],
};

export function evaluateLanguageMatch(browserLang, countryCode) {
  const lang = String(browserLang || '').trim();
  const cc = String(countryCode || '').trim().toUpperCase();
  if (!lang || !cc) return { status: 'unknown', browserLang: lang, countryCode: cc };
  const primary = lang.toLowerCase().split('-')[0];
  const expected = COUNTRY_PRIMARY_LANGS[cc];
  if (!expected) return { status: 'unknown', browserLang: lang, countryCode: cc };
  return {
    status: expected.includes(primary) ? 'match' : 'mismatch',
    browserLang: lang,
    countryCode: cc,
  };
}

export function shouldShowUpgradeSuggestion(report) {
  if (!report) return false;
  return (
    report.grade === 'C' ||
    report.grade === 'D' ||
    report.networkClass === 'datacenter' ||
    report.geoAlignment === 'drift' ||
    (report.dnsbl && report.dnsbl.listed > 0)
  );
}

export function upsertHistory(existingList, report, maxItems = MAX_HISTORY) {
  if (!report || !report.ip) return Array.isArray(existingList) ? existingList : [];
  const item = {
    ip: report.ip,
    countryCode: report.geo?.countryCode || '',
    country: report.geo?.country || '',
    city: report.geo?.city || '',
    isp: report.geo?.isp || '',
    asn: report.geo?.asn || '',
    purityScore: Number(report.purityScore) || 0,
    grade: report.grade || 'B',
    networkClass: report.networkClass || 'isp_commercial',
    geoAlignment: report.geoAlignment || 'native',
    dnsblListed: Number(report.dnsbl?.listed) || 0,
    checkedAt: report.checkedAt || new Date().toISOString(),
  };
  const filtered = (Array.isArray(existingList) ? existingList : []).filter(
    (entry) => entry && entry.ip !== item.ip
  );
  return [item, ...filtered].slice(0, maxItems);
}

export function formatPlainTextReport(report, envAudit) {
  if (!report) return '';
  const loc = [report.geo?.city, report.geo?.region, report.geo?.country]
    .filter(Boolean)
    .join(', ');
  const rdapSummary = formatRdapSummary(report.rdap);
  const dnsblTotal = Number(report.dnsbl?.total) || 0;
  const dnsblLine =
    dnsblTotal > 0
      ? `DNSBL: ${report.dnsbl?.listed ?? 0}/${dnsblTotal} listed`
      : 'DNSBL: N/A (not applicable)';
  const lines = [
    `IP Purity Check by IPCrazy (https://ipcrazy.com/tools/ip-purity-check)`,
    `IP: ${report.ip} (${report.version || 'IPv4'})`,
    `Score: ${report.purityScore}/100 (Grade ${report.grade})`,
    `Classification: ${report.networkClass} | Alignment: ${report.geoAlignment}`,
    `Location: ${loc || 'Unknown'} (${report.geo?.countryCode || '--'})`,
    `ISP / ASN: ${report.geo?.isp || '--'} (${report.geo?.asn || '--'})`,
    `RDAP: ${rdapSummary.detail || rdapSummary.countryCode}`,
    dnsblLine,
  ];
  if (envAudit) {
    lines.push(
      `Browser Audit: WebRTC=${envAudit.webrtc?.status || 'n/a'} | Timezone=${envAudit.tz?.status || 'n/a'} | Language=${envAudit.lang?.status || 'n/a'}`
    );
  }
  return lines.join('\n');
}
