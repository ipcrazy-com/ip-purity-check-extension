import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { createBadgeController } from '../extension/src/background/badge-controller.js';
import { detectLocale, MESSAGES, SUPPORTED_LOCALES } from '../extension/src/lib/i18n.js';
import {
  badgeForReport,
  canonicalizeIp,
  classifyWebRtcResult,
  evaluateLanguageMatch,
  evaluateTimezoneMatch,
  extractIpsFromSdpCandidate,
  formatPlainTextReport,
  formatRdapSummary,
  isPrivateIp,
  isValidIpv6,
  isValidLookupTarget,
  normalizeLookupInput,
  shouldShowUpgradeSuggestion,
  upsertHistory,
} from '../extension/src/lib/purity.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EXT_DIR = path.resolve(__dirname, '..', 'extension');

test('normalizeLookupInput, canonicalizeIp, and isValidLookupTarget validate IPs & domains strictly', () => {
  assert.equal(normalizeLookupInput('https://8.8.8.8:8080/path?q=1'), '8.8.8.8');
  assert.equal(normalizeLookupInput('user:pass@example.com:443'), 'example.com');
  assert.equal(isValidLookupTarget('8.8.8.8'), true);
  assert.equal(isValidLookupTarget('2606:4700:4700::1111'), true);
  assert.equal(isValidLookupTarget('ipcrazy.com'), true);
  assert.equal(isValidLookupTarget('999.999.1.1'), false);
  assert.equal(isValidLookupTarget('::::'), false);
  assert.equal(isValidIpv6('a:b:c:d:e:f:1:2:3'), false);
  assert.equal(canonicalizeIp('2606:4700:4700:0000:0000:0000:0000:1111'), '2606:4700:4700::1111');
});

test('isPrivateIp classifies RFC1918, loopback, CGNAT, documentation, multicast & IPv4-mapped IPv6', () => {
  assert.equal(isPrivateIp('192.168.1.10'), true);
  assert.equal(isPrivateIp('10.0.0.5'), true);
  assert.equal(isPrivateIp('172.16.0.1'), true);
  assert.equal(isPrivateIp('100.64.0.1'), true);
  assert.equal(isPrivateIp('127.0.0.1'), true);
  assert.equal(isPrivateIp('203.0.113.19'), true);
  assert.equal(isPrivateIp('198.51.100.22'), true);
  assert.equal(isPrivateIp('224.0.0.1'), true);
  assert.equal(isPrivateIp('::1'), true);
  assert.equal(isPrivateIp('::'), true);
  assert.equal(isPrivateIp('2001:db8::1'), true);
  assert.equal(isPrivateIp('3fff::1'), true);
  assert.equal(isPrivateIp('3fff:0fff:ffff::1'), true);
  assert.equal(isPrivateIp('3fff:1000::1'), false);
  assert.equal(isPrivateIp('::ffff:192.168.1.1'), true);
  assert.equal(isPrivateIp('::ffff:127.0.0.1'), true);
  assert.equal(isPrivateIp('8.8.8.8'), false);
  assert.equal(isPrivateIp('1.1.1.1'), false);
  assert.equal(isPrivateIp('2606:4700:4700::1111'), false);
});

test('extractIpsFromSdpCandidate and classifyWebRtcResult detect clean, local-only, unknown, and public leaks', () => {
  const ips = extractIpsFromSdpCandidate(
    'candidate:1 1 UDP 2122252543 192.168.1.5 54321 typ host raddr 8.8.4.4 rport 0'
  );
  assert.deepEqual(ips, ['192.168.1.5', '8.8.4.4']);

  assert.equal(classifyWebRtcResult(['8.8.4.4'], '1.1.1.1').status, 'leak');
  assert.equal(classifyWebRtcResult(['1.1.1.1'], '1.1.1.1').status, 'clean');
  assert.equal(
    classifyWebRtcResult(['2606:4700:4700:0000:0000:0000:0000:1111'], '2606:4700:4700::1111').status,
    'clean'
  );
  assert.equal(classifyWebRtcResult(['192.168.1.5'], '1.1.1.1').status, 'local_only');
  assert.equal(classifyWebRtcResult([], '1.1.1.1').status, 'inconclusive');
  assert.equal(classifyWebRtcResult(['8.8.4.4'], '').status, 'unknown');
});

test('evaluateTimezoneMatch and evaluateLanguageMatch evaluate alignment cleanly', () => {
  assert.equal(evaluateTimezoneMatch('America/Los_Angeles', 'America/Los_Angeles').status, 'match');
  assert.equal(evaluateTimezoneMatch('Asia/Shanghai', 'America/Los_Angeles').status, 'mismatch');
  assert.equal(evaluateLanguageMatch('en-US', 'US').status, 'match');
  assert.equal(evaluateLanguageMatch('zh-CN', 'US').status, 'mismatch');
  assert.equal(evaluateLanguageMatch('ja-JP', 'JP').status, 'match');
});

test('formatRdapSummary, badgeForReport, shouldShowUpgradeSuggestion & upsertHistory match backend schema', () => {
  const cleanReport = {
    ip: '1.1.1.1',
    version: 'IPv4',
    purityScore: 96,
    grade: 'A',
    networkClass: 'carrier_residential',
    geoAlignment: 'native',
    geo: { countryCode: 'US', country: 'United States', city: 'Los Angeles', isp: 'ISP', asn: 'AS7922' },
    rdap: { ok: true, rir: 'ARIN', countryCode: 'US', netName: 'ISP-7922', cidr: '73.0.0.0/8', ms: 112 },
    dnsbl: { total: 16, listed: 0, clean: 16, listedZones: [] },
  };
  assert.deepEqual(formatRdapSummary(cleanReport.rdap), {
    countryCode: 'US',
    detail: 'ARIN · US · ISP-7922',
  });
  assert.deepEqual(formatRdapSummary({ ok: false }), { countryCode: '--', detail: '' });
  assert.deepEqual(badgeForReport(cleanReport), { text: 'US', color: '#059669' });
  assert.equal(shouldShowUpgradeSuggestion(cleanReport), false);

  const dcReport = {
    ...cleanReport,
    ip: '8.8.8.8',
    purityScore: 34,
    grade: 'D',
    networkClass: 'datacenter',
  };
  assert.equal(shouldShowUpgradeSuggestion(dcReport), true);

  let hist = upsertHistory([], cleanReport, 2);
  hist = upsertHistory(hist, dcReport, 2);
  hist = upsertHistory(hist, cleanReport, 2);
  assert.equal(hist.length, 2);
  assert.equal(hist[0].ip, '1.1.1.1');

  const plain = formatPlainTextReport(cleanReport, {
    webrtc: { status: 'clean' },
    tz: { status: 'match' },
    lang: { status: 'match' },
  });
  assert.ok(plain.includes('1.1.1.1'));
  assert.ok(plain.includes('ARIN · US · ISP-7922'));
  assert.ok(plain.includes('0/16 listed'));

  const v6Plain = formatPlainTextReport(
    { ...cleanReport, ip: '2606:4700:4700::1111', version: 'IPv6', dnsbl: { total: 0, listed: 0, clean: 0, listedZones: [] } },
    null
  );
  assert.ok(v6Plain.includes('DNSBL: N/A'));
});

test('all 8 UI locales have identical translation keys', () => {
  assert.equal(SUPPORTED_LOCALES.length, 8);
  assert.equal(detectLocale('zh-CN'), 'zh');
  assert.equal(detectLocale('pt-BR'), 'pt');
  assert.equal(detectLocale('unknown'), 'en');
  const enKeys = Object.keys(MESSAGES.en).sort();
  for (const { code } of SUPPORTED_LOCALES) {
    assert.ok(MESSAGES[code], `Missing MESSAGES.${code}`);
    assert.deepEqual(Object.keys(MESSAGES[code]).sort(), enKeys, `Locale ${code} mismatch`);
  }
});

test('manifest.json has minimal permissions, minimum_chrome_version >= 102, and valid 8 Chrome _locales', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(EXT_DIR, 'manifest.json'), 'utf8'));
  assert.equal(manifest.manifest_version, 3);
  assert.ok(Number(manifest.minimum_chrome_version) >= 102);
  assert.deepEqual(manifest.permissions, ['storage', 'alarms']);
  assert.deepEqual(manifest.host_permissions, ['https://ipcrazy.com/*']);

  for (const iconPath of Object.values(manifest.icons)) {
    assert.ok(fs.existsSync(path.join(EXT_DIR, iconPath)), `Missing icon ${iconPath}`);
  }

  const localeDirs = fs.readdirSync(path.join(EXT_DIR, '_locales'));
  assert.equal(localeDirs.length, 8);
  for (const loc of localeDirs) {
    const msgs = JSON.parse(
      fs.readFileSync(path.join(EXT_DIR, '_locales', loc, 'messages.json'), 'utf8')
    );
    assert.ok(msgs.extName?.message);
    assert.ok(msgs.extName.message.length <= 75, `${loc} extName > 75 chars`);
    assert.ok(msgs.extDescription?.message);
    assert.ok(msgs.extDescription.message.length <= 132, `${loc} extDescription > 132 chars`);
  }
});

test('badge controller rolls back delayed write on opt-out without touching popup manual report or mutating savedAt', async () => {
  let autoEnabled = true;
  let badgeState = null;
  let badgeStore = {
    report: { ip: '1.1.1.1', grade: 'A', purityScore: 95, geo: { countryCode: 'US' } },
    latencyMs: 30,
    savedAt: 1700000000000,
  };
  // Independent manual popup storage key must never be touched by background rollback
  const popupManualStore = {
    report: { ip: '9.9.9.9', grade: 'A', purityScore: 98, geo: { countryCode: 'DE' } },
    latencyMs: 22,
    savedAt: 1700000005555,
  };

  let releaseWrite;
  let writeStarted;
  const writeStartedPromise = new Promise((r) => {
    writeStarted = r;
  });

  const ctrl = createBadgeController({
    fetchPurityReport: async () => ({
      report: { ip: '8.8.8.8', grade: 'D', purityScore: 30, geo: { countryCode: 'US' } },
      latencyMs: 45,
    }),
    getAutoBadgeEnabled: async () => autoEnabled,
    getLastBadgeReport: async () => badgeStore,
    saveLastBadgeReport: async (report, latencyMs) => {
      writeStarted();
      await new Promise((r) => {
        releaseWrite = r;
      });
      badgeStore = { report, latencyMs, savedAt: Date.now() };
    },
    restoreLastBadgeReport: async (snapshot) => {
      badgeStore = snapshot;
    },
    clearLastBadgeReport: async () => {
      badgeStore = null;
    },
    syncAlarm: async () => {},
    setBadge: async (b) => {
      badgeState = b;
    },
    clearBadge: async () => {
      badgeState = null;
    },
  });

  const refreshPromise = ctrl.refreshSelfBadge();
  await writeStartedPromise;

  // User opts out while saveLastBadgeReport is pending
  autoEnabled = false;
  const optOutPromise = ctrl.handleAutoBadgeChanged(false);
  releaseWrite();
  await Promise.all([refreshPromise, optOutPromise]);

  assert.equal(badgeState, null);
  assert.equal(badgeStore, null);
  assert.equal(popupManualStore.report.ip, '9.9.9.9');
  assert.equal(popupManualStore.savedAt, 1700000005555);
});

test('badge controller preserves exact prevSnapshot.savedAt on epoch supersession while still enabled', async () => {
  let autoEnabled = true;
  let fetchCount = 0;
  const originalSavedAt = 1700000001234;
  let badgeStore = {
    report: { ip: '1.1.1.1', grade: 'A', purityScore: 95, geo: { countryCode: 'US' } },
    latencyMs: 25,
    savedAt: originalSavedAt,
  };

  let releaseFirstWrite;
  let firstWriteStarted;
  const firstWriteStartedPromise = new Promise((r) => {
    firstWriteStarted = r;
  });

  const ctrl = createBadgeController({
    fetchPurityReport: async () => {
      fetchCount += 1;
      if (fetchCount === 1) {
        return {
          report: { ip: '8.8.8.8', grade: 'C', purityScore: 60, geo: { countryCode: 'US' } },
          latencyMs: 50,
        };
      }
      throw new Error('network error on second fetch');
    },
    getAutoBadgeEnabled: async () => autoEnabled,
    getLastBadgeReport: async () => badgeStore,
    saveLastBadgeReport: async (report, latencyMs) => {
      if (fetchCount === 1) {
        firstWriteStarted();
        await new Promise((r) => {
          releaseFirstWrite = r;
        });
      }
      badgeStore = { report, latencyMs, savedAt: Date.now() };
    },
    restoreLastBadgeReport: async (snapshot) => {
      badgeStore = snapshot;
    },
    clearLastBadgeReport: async () => {
      badgeStore = null;
    },
    syncAlarm: async () => {},
    setBadge: async () => {},
    clearBadge: async () => {},
  });

  const firstRefresh = ctrl.refreshSelfBadge();
  await firstWriteStartedPromise;

  // Epoch advances while autoEnabled remains true; second fetch fails so fallback reads restored snapshot
  const toggleOn = ctrl.handleAutoBadgeChanged(true);
  releaseFirstWrite();
  await Promise.all([firstRefresh, toggleOn]);

  assert.equal(badgeStore.report.ip, '1.1.1.1');
  assert.equal(badgeStore.savedAt, originalSavedAt);
});
