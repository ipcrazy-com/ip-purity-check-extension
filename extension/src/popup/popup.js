import { fetchPurityReport } from '../lib/api.js';
import { detectLocale, SUPPORTED_LOCALES, t } from '../lib/i18n.js';
import {
  classifyWebRtcResult,
  evaluateLanguageMatch,
  evaluateTimezoneMatch,
  extractIpsFromSdpCandidate,
  formatPlainTextReport,
  formatRdapSummary,
  gradeMeta,
  isValidLookupTarget,
  normalizeLookupInput,
  shouldShowUpgradeSuggestion,
  upsertHistory,
} from '../lib/purity.js';
import { renderShareCardDataUrl } from '../lib/share-card.js';
import {
  clearHistory,
  getAutoBadgeEnabled,
  getHistory,
  getLastSelfReport,
  getStoredLocale,
  saveHistory,
  saveLastSelfReport,
  setAutoBadgeEnabled,
  setStoredLocale,
} from '../lib/storage.js';

const $ = (id) => document.getElementById(id);

const VALID_SCENARIO_LEVELS = new Set(['good', 'caution', 'poor']);

const state = {
  locale: 'en',
  report: null,
  latencyMs: 0,
  isCustomTarget: false,
  envAudit: null,
  history: [],
  activeRequestId: 0,
  activeController: null,
  feedbackTimers: new Map(),
};

function setTimedText(elId, tempText, restoreFn, delayMs = 1300) {
  const prev = state.feedbackTimers.get(elId);
  if (prev) clearTimeout(prev);
  $(elId).textContent = tempText;
  const timer = setTimeout(() => {
    state.feedbackTimers.delete(elId);
    restoreFn();
  }, delayMs);
  state.feedbackTimers.set(elId, timer);
}

function labelAlignment(val) {
  if (val === 'native') return t(state.locale, 'alignNative');
  if (val === 'broadcast') return t(state.locale, 'alignBroadcast');
  return t(state.locale, 'alignDrift');
}

function labelNetworkClass(val) {
  if (val === 'carrier_residential') return t(state.locale, 'classResidential');
  if (val === 'datacenter') return t(state.locale, 'classDatacenter');
  return t(state.locale, 'classIsp');
}

function labelScenarioStatus(val) {
  if (val === 'good') return t(state.locale, 'stGood');
  if (val === 'poor') return t(state.locale, 'stPoor');
  return t(state.locale, 'stCaution');
}

function applyStaticLabels() {
  const loc = state.locale;
  $('brandTitle').textContent = t(loc, 'brandTitle');
  $('brandSub').textContent = t(loc, 'brandSub');
  $('tabInspect').textContent = t(loc, 'tabInspect');
  $('tabHistory').textContent = `${t(loc, 'tabHistory')} (${state.history.length})`;
  $('lookupInput').placeholder = t(loc, 'placeholderIp');
  $('lookupBtn').textContent = t(loc, 'btnCheck');
  $('myIpBtn').textContent = t(loc, 'btnMyIp');
  $('refreshBtn').title = t(loc, 'btnRefresh');
  $('copyHint').textContent = t(loc, 'btnCopy');
  $('loadingText').textContent = t(loc, 'loading');
  $('scoreLabel').textContent = t(loc, 'scoreLabel');
  $('labelIsp').textContent = t(loc, 'labelIsp');
  $('labelAsn').textContent = t(loc, 'labelAsn');
  $('labelRdap').textContent = t(loc, 'labelRdap');
  $('labelLatency').textContent = t(loc, 'labelLatency');
  $('sectionEnv').textContent = t(loc, 'sectionEnv');
  $('envWebrtcLabel').textContent = t(loc, 'envWebrtc');
  $('envTzLabel').textContent = t(loc, 'envTimezone');
  $('envLangLabel').textContent = t(loc, 'envLanguage');
  $('sectionScenarios').textContent = t(loc, 'sectionScenarios');
  $('sectionSources').textContent = t(loc, 'sectionSources');
  $('exportPngBtn').textContent = t(loc, 'btnExportPng');
  $('copyReportBtn').textContent = t(loc, 'btnCopyReport');
  $('autoBadgeLabel').textContent = t(loc, 'autoBadgeLabel');
  $('upgradeTitle').textContent = t(loc, 'upgradeTitle');
  $('upgradeDesc').textContent = t(loc, 'upgradeDesc');
  $('upgradeLink').textContent = t(loc, 'upgradeCta');
  $('footerWebTools').textContent = t(loc, 'footerWebTools');
  $('footerProxyExt').textContent = t(loc, 'footerProxyExt');
  $('historyEmpty').textContent = t(loc, 'historyEmpty');
  $('clearHistoryBtn').textContent = t(loc, 'historyClear');

  const webPath = loc === 'en' ? '/tools/ip-purity-check' : `/${loc}/tools/ip-purity-check`;
  const promoPath =
    loc === 'en'
      ? '/dashboard/buy/static-isp?promo=TRY1'
      : `/${loc}/dashboard/buy/static-isp?promo=TRY1`;
  $('footerWebTools').href = `https://ipcrazy.com${webPath}`;
  $('upgradeLink').href = `https://ipcrazy.com${promoPath}`;
}

function showError(msg) {
  $('errorBox').textContent = msg;
  $('errorBox').hidden = !msg;
}

function setLoading(on) {
  $('loadingBox').hidden = !on;
  if (on) {
    $('reportContent').hidden = true;
    showError('');
  }
}

function addPill(container, text, cls) {
  const el = document.createElement('span');
  el.className = `pill ${cls}`;
  el.textContent = text;
  container.appendChild(el);
}

function runWebRtcProbe(exitIp) {
  return new Promise((resolve) => {
    const RTCPC =
      typeof window !== 'undefined' &&
      (window.RTCPeerConnection || window.webkitRTCPeerConnection);
    if (!RTCPC) {
      resolve({ status: 'unsupported', publicIps: [], localIps: [], leakedPublic: [] });
      return;
    }

    const discovered = [];
    let settled = false;
    let pc;
    let timeoutId;

    const finish = (complete = true) => {
      if (settled) return;
      settled = true;
      if (timeoutId) clearTimeout(timeoutId);
      try {
        pc?.close();
      } catch {}
      resolve(classifyWebRtcResult(discovered, exitIp, { complete }));
    };

    try {
      pc = new RTCPC({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
      });
      pc.createDataChannel('probe');
      pc.onicecandidate = (evt) => {
        if (!evt.candidate) {
          finish(true);
          return;
        }
        const ips = extractIpsFromSdpCandidate(evt.candidate.candidate);
        for (const ip of ips) {
          if (!discovered.includes(ip)) discovered.push(ip);
        }
      };
      pc.createOffer()
        .then((offer) => pc.setLocalDescription(offer))
        .catch(() => finish(false));
      timeoutId = setTimeout(() => finish(false), 2200);
    } catch {
      finish(false);
    }
  });
}

function renderEnvAudit(audit) {
  const loc = state.locale;
  const wEl = $('envWebrtcVal');
  const tzEl = $('envTzVal');
  const langEl = $('envLangVal');

  if (!audit) {
    wEl.textContent = t(loc, 'webrtcChecking');
    wEl.className = 'env-badge neutral';
    return;
  }

  const wMap = {
    checking: [t(loc, 'webrtcChecking'), 'neutral'],
    clean: [t(loc, 'webrtcClean'), 'good'],
    local_only: [t(loc, 'webrtcLocalOnly'), 'warn'],
    leak: [t(loc, 'webrtcLeak'), 'bad'],
    inconclusive: [t(loc, 'webrtcInconclusive'), 'neutral'],
    unsupported: [t(loc, 'webrtcUnsupported'), 'neutral'],
    unknown: [t(loc, 'matchUnknown'), 'neutral'],
  };
  const [wText, wCls] = wMap[audit.webrtc.status] || [t(loc, 'matchUnknown'), 'neutral'];
  wEl.textContent = wText;
  wEl.className = `env-badge ${wCls}`;
  wEl.title = audit.webrtc.leakedPublic?.length
    ? audit.webrtc.leakedPublic.join(', ')
    : wText;

  const tzMap = {
    match: [t(loc, 'matchOk'), 'good'],
    mismatch: [t(loc, 'matchMismatch'), 'warn'],
    unknown: [t(loc, 'matchUnknown'), 'neutral'],
  };
  const [tzText, tzCls] = tzMap[audit.tz.status] || [t(loc, 'matchUnknown'), 'neutral'];
  tzEl.textContent = tzText;
  tzEl.className = `env-badge ${tzCls}`;
  tzEl.title = `${audit.tz.browserTz || '--'} vs ${audit.tz.exitTz || '--'}`;

  const [lText, lCls] = tzMap[audit.lang.status] || [t(loc, 'matchUnknown'), 'neutral'];
  langEl.textContent = lText;
  langEl.className = `env-badge ${lCls}`;
  langEl.title = `${audit.lang.browserLang || '--'} (${audit.lang.countryCode || '--'})`;
}

function renderReport() {
  const report = state.report;
  if (!report) return;
  const loc = state.locale;

  $('reportContent').hidden = false;
  $('myIpBtn').hidden = !state.isCustomTarget;
  $('customBanner').hidden = !state.isCustomTarget;
  if (state.isCustomTarget) {
    $('customBannerText').textContent = `${t(loc, 'viewingCustom')}: ${report.ip}`;
  }

  const gm = gradeMeta(report.grade, report.networkClass);
  const ring = $('scoreRing');
  ring.style.borderColor = gm.color;
  ring.style.background = gm.bg;
  $('scoreNum').textContent = String(report.purityScore ?? 0);
  $('gradeBadge').textContent = `${t(loc, 'gradePrefix')} ${gm.grade}`;
  $('gradeBadge').style.background = gm.color;

  $('ipText').textContent = report.ip;
  $('ipVerBadge').textContent = report.version || 'IPv4';
  const locParts = [report.geo?.city, report.geo?.region, report.geo?.country].filter(Boolean);
  $('locationLine').textContent =
    `${report.geo?.countryCode ? `[${report.geo.countryCode}] ` : ''}${locParts.join(', ') || '--'}`;

  const pills = $('corePills');
  pills.textContent = '';
  addPill(
    pills,
    labelAlignment(report.geoAlignment),
    report.geoAlignment === 'native' ? 'good' : report.geoAlignment === 'broadcast' ? 'warn' : 'bad'
  );
  addPill(
    pills,
    labelNetworkClass(report.networkClass),
    report.networkClass === 'datacenter' ? 'bad' : 'info'
  );
  const listed = Number(report.dnsbl?.listed) || 0;
  const total = Number(report.dnsbl?.total) || 0;
  if (total > 0) {
    addPill(
      pills,
      `${listed === 0 ? t(loc, 'dnsblClean') : t(loc, 'dnsblListed')} (${listed}/${total})`,
      listed === 0 ? 'good' : 'bad'
    );
  } else {
    addPill(pills, t(loc, 'dnsblNa'), 'neutral');
  }

  const rdapSummary = formatRdapSummary(report.rdap);
  $('valIsp').textContent = report.geo?.isp || report.geo?.org || '--';
  $('valIsp').title = $('valIsp').textContent;
  $('valAsn').textContent = report.geo?.asn || '--';
  $('valRdap').textContent = rdapSummary.countryCode;
  $('valRdap').title = rdapSummary.detail || rdapSummary.countryCode;
  $('valLatency').textContent = state.latencyMs > 0 ? `${state.latencyMs} ms` : '--';

  $('envSection').hidden = state.isCustomTarget;
  if (!state.isCustomTarget) {
    renderEnvAudit(state.envAudit);
  }

  const scGrid = $('scenarioGrid');
  scGrid.textContent = '';
  const scEntries = [
    ['scEcommerce', report.scenarios?.ecommerce],
    ['scAi', report.scenarios?.aiWorkspaces],
    ['scAd', report.scenarios?.adVerification],
    ['scScraping', report.scenarios?.scraping],
  ];
  for (const [key, rawVal] of scEntries) {
    const val = VALID_SCENARIO_LEVELS.has(rawVal) ? rawVal : 'caution';
    const row = document.createElement('div');
    row.className = 'sc-item';
    const name = document.createElement('span');
    name.textContent = t(loc, key);
    const tag = document.createElement('span');
    tag.className = `sc-tag ${val}`;
    tag.textContent = labelScenarioStatus(val);
    row.append(name, tag);
    scGrid.appendChild(row);
  }

  const srcList = $('sourcesList');
  srcList.textContent = '';
  const sources = Array.isArray(report.sources) ? report.sources : [];
  for (const src of sources) {
    const row = document.createElement('div');
    row.className = 'source-row';
    const left = document.createElement('span');
    left.className = 'source-name';
    left.textContent = src.provider || src.source || 'GeoIP';
    const right = document.createElement('span');
    right.className = 'source-val';
    right.textContent = src.ok
      ? [src.countryCode, src.city, src.asn].filter(Boolean).join(' · ') || src.country || '--'
      : t(loc, 'sourceUnavailable');
    row.append(left, right);
    srcList.appendChild(row);
  }
  if (report.rdap) {
    const row = document.createElement('div');
    row.className = 'source-row';
    const left = document.createElement('span');
    left.className = 'source-name';
    left.textContent = 'RIR RDAP';
    const right = document.createElement('span');
    right.className = 'source-val';
    right.textContent = report.rdap.ok
      ? rdapSummary.detail || rdapSummary.countryCode
      : t(loc, 'sourceUnavailable');
    row.append(left, right);
    srcList.appendChild(row);
  }

  $('upgradeCard').hidden = !shouldShowUpgradeSuggestion(report);
}

function renderHistory() {
  const listEl = $('historyList');
  listEl.textContent = '';
  $('historyCount').textContent = `${t(state.locale, 'tabHistory')} (${state.history.length})`;
  $('tabHistory').textContent = `${t(state.locale, 'tabHistory')} (${state.history.length})`;
  $('historyEmpty').hidden = state.history.length > 0;

  for (const entry of state.history) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'history-item';

    const main = document.createElement('div');
    main.className = 'hist-main';
    const ipEl = document.createElement('div');
    ipEl.className = 'hist-ip mono';
    ipEl.textContent = entry.ip;
    const subEl = document.createElement('div');
    subEl.className = 'hist-sub';
    subEl.textContent = [entry.countryCode, entry.city || entry.country, entry.isp]
      .filter(Boolean)
      .join(' · ');
    main.append(ipEl, subEl);

    const gm = gradeMeta(entry.grade, entry.networkClass);
    const score = document.createElement('span');
    score.className = 'hist-score';
    score.style.background = gm.bg;
    score.style.color = gm.color;
    score.textContent = `${entry.purityScore} · ${gm.grade}`;

    btn.append(main, score);
    btn.addEventListener('click', () => {
      switchTab('inspect');
      $('lookupInput').value = entry.ip;
      runInspection(entry.ip);
    });
    listEl.appendChild(btn);
  }
}

function switchTab(name) {
  const isInspect = name === 'inspect';
  $('tabInspect').classList.toggle('active', isInspect);
  $('tabInspect').setAttribute('aria-selected', String(isInspect));
  $('tabHistory').classList.toggle('active', !isInspect);
  $('tabHistory').setAttribute('aria-selected', String(!isInspect));
  $('viewInspect').hidden = !isInspect;
  $('viewHistory').hidden = isInspect;
}

async function runInspection(customTarget = '') {
  const cleanTarget = normalizeLookupInput(customTarget);
  if (customTarget && !isValidLookupTarget(cleanTarget)) {
    showError(t(state.locale, 'invalidTarget'));
    return;
  }

  // Cancel any in-flight request and stamp monotonic sequence ID to eliminate race conditions
  if (state.activeController) {
    state.activeController.abort();
  }
  const controller = new AbortController();
  state.activeController = controller;
  const reqId = ++state.activeRequestId;
  const isCustom = Boolean(cleanTarget);

  state.isCustomTarget = isCustom;
  state.envAudit = null;
  setLoading(true);

  try {
    const { report, latencyMs } = await fetchPurityReport(cleanTarget, {
      signal: controller.signal,
    });
    if (reqId !== state.activeRequestId) return;

    state.report = report;
    state.latencyMs = latencyMs;
    state.isCustomTarget = isCustom;
    setLoading(false);

    state.history = upsertHistory(state.history, report);
    await saveHistory(state.history);
    if (reqId !== state.activeRequestId) return;
    renderHistory();

    if (!isCustom) {
      await saveLastSelfReport(report, latencyMs);
      if (reqId !== state.activeRequestId) return;
      chrome.runtime.sendMessage({ type: 'BADGE_UPDATE', report }).catch(() => {});

      const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      const tz = evaluateTimezoneMatch(browserTz, report.geo?.timezone || '');
      const lang = evaluateLanguageMatch(navigator.language || '', report.geo?.countryCode || '');
      state.envAudit = { webrtc: { status: 'checking' }, tz, lang };
      renderReport();

      const webrtc = await runWebRtcProbe(report.ip);
      if (reqId !== state.activeRequestId) return;
      state.envAudit = { webrtc, tz, lang };
      renderEnvAudit(state.envAudit);
    } else {
      renderReport();
    }
  } catch (err) {
    if (reqId !== state.activeRequestId) return;
    if (err && err.name === 'AbortError' && controller.signal.aborted) return;
    setLoading(false);
    const msg =
      err && err.code === 'TIMEOUT'
        ? t(state.locale, 'requestTimeout')
        : err instanceof Error
          ? err.message
          : 'Request failed';
    showError(msg);
  }
}

async function init() {
  const select = $('localeSelect');
  for (const item of SUPPORTED_LOCALES) {
    const opt = document.createElement('option');
    opt.value = item.code;
    opt.textContent = item.label;
    select.appendChild(opt);
  }

  const storedLocale = await getStoredLocale();
  state.locale = detectLocale(storedLocale);
  select.value = state.locale;

  state.history = await getHistory();
  $('autoBadgeCheckbox').checked = await getAutoBadgeEnabled();

  applyStaticLabels();
  renderHistory();

  const cached = await getLastSelfReport();
  if (cached?.report) {
    state.report = cached.report;
    state.latencyMs = cached.latencyMs || 0;
    renderReport();
  }

  select.addEventListener('change', async () => {
    state.locale = select.value;
    await setStoredLocale(state.locale);
    applyStaticLabels();
    renderReport();
    renderHistory();
  });

  $('tabInspect').addEventListener('click', () => switchTab('inspect'));
  $('tabHistory').addEventListener('click', () => switchTab('history'));

  $('lookupForm').addEventListener('submit', (e) => {
    e.preventDefault();
    runInspection($('lookupInput').value);
  });

  $('myIpBtn').addEventListener('click', () => {
    $('lookupInput').value = '';
    runInspection('');
  });

  $('refreshBtn').addEventListener('click', () => {
    runInspection(state.isCustomTarget ? $('lookupInput').value : '');
  });

  $('ipCopyBtn').addEventListener('click', async () => {
    if (!state.report?.ip) return;
    await navigator.clipboard.writeText(state.report.ip).catch(() => {});
    setTimedText('copyHint', t(state.locale, 'copied'), () => {
      $('copyHint').textContent = t(state.locale, 'btnCopy');
    });
  });

  $('copyReportBtn').addEventListener('click', async () => {
    if (!state.report) return;
    const text = formatPlainTextReport(state.report, state.isCustomTarget ? null : state.envAudit);
    await navigator.clipboard.writeText(text).catch(() => {});
    setTimedText('copyReportBtn', t(state.locale, 'copied'), () => {
      $('copyReportBtn').textContent = t(state.locale, 'btnCopyReport');
    });
  });

  $('exportPngBtn').addEventListener('click', () => {
    if (!state.report) return;
    const loc = state.locale;
    const listed = Number(state.report.dnsbl?.listed) || 0;
    const total = Number(state.report.dnsbl?.total) || 0;
    const labels = {
      gradePrefix: t(loc, 'gradePrefix'),
      alignment: labelAlignment(state.report.geoAlignment),
      networkClass: labelNetworkClass(state.report.networkClass),
      dnsbl:
        total > 0
          ? `${listed === 0 ? t(loc, 'dnsblClean') : t(loc, 'dnsblListed')} (${listed}/${total})`
          : t(loc, 'dnsblNa'),
      labelRdap: t(loc, 'labelRdap'),
      envWebrtc: t(loc, 'envWebrtc'),
      envTimezone: t(loc, 'envTimezone'),
      envLanguage: t(loc, 'envLanguage'),
      matchUnknown: t(loc, 'matchUnknown'),
    };
    const isCheckingWebRtc =
      !state.envAudit || state.envAudit.webrtc?.status === 'checking';
    const envLabels = state.isCustomTarget
      ? null
      : {
          webrtcLabel: isCheckingWebRtc
            ? t(loc, 'matchUnknown')
            : $('envWebrtcVal').textContent,
          tzLabel: $('envTzVal').textContent,
          langLabel: $('envLangVal').textContent,
        };
    const dataUrl = renderShareCardDataUrl(state.report, envLabels, labels);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `ip-purity-${state.report.ip.replace(/[^a-zA-Z0-9.-]/g, '_')}.png`;
    a.click();
    setTimedText('exportPngBtn', t(loc, 'exported'), () => {
      $('exportPngBtn').textContent = t(state.locale, 'btnExportPng');
    });
  });

  $('autoBadgeCheckbox').addEventListener('change', async () => {
    const enabled = $('autoBadgeCheckbox').checked;
    await setAutoBadgeEnabled(enabled);
    chrome.runtime.sendMessage({ type: 'AUTO_BADGE_CHANGED', enabled }).catch(() => {});
  });

  $('clearHistoryBtn').addEventListener('click', async () => {
    state.history = [];
    await clearHistory();
    renderHistory();
  });

  await runInspection('');
}

init();
