const KEYS = {
  LAST_REPORT: 'ip_purity_last_report',
  BADGE_REPORT: 'ip_purity_badge_report',
  HISTORY: 'ip_purity_history',
  LOCALE: 'ip_purity_locale',
  AUTO_BADGE: 'ip_purity_auto_badge',
};

function localArea() {
  return chrome.storage.local;
}

export async function getLastSelfReport() {
  const data = await localArea().get(KEYS.LAST_REPORT);
  return data[KEYS.LAST_REPORT] || null;
}

export async function saveLastSelfReport(report, latencyMs) {
  await localArea().set({
    [KEYS.LAST_REPORT]: {
      report,
      latencyMs: Number(latencyMs) || 0,
      savedAt: Date.now(),
    },
  });
}

export async function getLastBadgeReport() {
  const data = await localArea().get(KEYS.BADGE_REPORT);
  return data[KEYS.BADGE_REPORT] || null;
}

export async function saveLastBadgeReport(report, latencyMs) {
  await localArea().set({
    [KEYS.BADGE_REPORT]: {
      report,
      latencyMs: Number(latencyMs) || 0,
      savedAt: Date.now(),
    },
  });
}

export async function restoreLastBadgeReport(snapshot) {
  if (!snapshot) {
    await localArea().remove(KEYS.BADGE_REPORT);
    return;
  }
  await localArea().set({ [KEYS.BADGE_REPORT]: snapshot });
}

export async function clearLastBadgeReport() {
  await localArea().remove(KEYS.BADGE_REPORT);
}

export async function getHistory() {
  const data = await localArea().get(KEYS.HISTORY);
  return Array.isArray(data[KEYS.HISTORY]) ? data[KEYS.HISTORY] : [];
}

export async function saveHistory(list) {
  await localArea().set({ [KEYS.HISTORY]: Array.isArray(list) ? list : [] });
}

export async function clearHistory() {
  await localArea().set({ [KEYS.HISTORY]: [] });
}

export async function getStoredLocale() {
  const data = await localArea().get(KEYS.LOCALE);
  return data[KEYS.LOCALE] || '';
}

export async function setStoredLocale(code) {
  await localArea().set({ [KEYS.LOCALE]: String(code || '') });
}

// Explicit opt-in: disabled by default so no background requests fire without user consent.
export async function getAutoBadgeEnabled() {
  const data = await localArea().get(KEYS.AUTO_BADGE);
  return data[KEYS.AUTO_BADGE] === true;
}

export async function setAutoBadgeEnabled(enabled) {
  await localArea().set({ [KEYS.AUTO_BADGE]: Boolean(enabled) });
}
