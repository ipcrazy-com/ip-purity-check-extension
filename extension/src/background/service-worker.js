import { fetchPurityReport } from '../lib/api.js';
import {
  clearLastBadgeReport,
  getAutoBadgeEnabled,
  getLastBadgeReport,
  restoreLastBadgeReport,
  saveLastBadgeReport,
} from '../lib/storage.js';
import { createBadgeController } from './badge-controller.js';

const ALARM_NAME = 'ip_purity_refresh_badge';
const ALARM_PERIOD_MINUTES = 5;

async function syncAlarm() {
  const enabled = await getAutoBadgeEnabled();
  await chrome.alarms.clear(ALARM_NAME);
  if (enabled) {
    chrome.alarms.create(ALARM_NAME, { periodInMinutes: ALARM_PERIOD_MINUTES });
  }
}

async function setBadge({ text, color, title }) {
  try {
    await chrome.action.setBadgeBackgroundColor({ color });
    if (typeof chrome.action.setBadgeTextColor === 'function') {
      await chrome.action.setBadgeTextColor({ color: '#ffffff' });
    }
    await chrome.action.setBadgeText({ text });
    await chrome.action.setTitle({ title });
  } catch {
    // Ignore transient badge update failures during browser shutdown
  }
}

async function clearBadge() {
  try {
    await chrome.action.setBadgeText({ text: '' });
    await chrome.action.setTitle({ title: 'IP Purity Check by IPCrazy' });
  } catch {}
}

const controller = createBadgeController({
  fetchPurityReport,
  getAutoBadgeEnabled,
  getLastBadgeReport,
  saveLastBadgeReport,
  restoreLastBadgeReport,
  clearLastBadgeReport,
  syncAlarm,
  setBadge,
  clearBadge,
});

chrome.runtime.onInstalled.addListener(async () => {
  await syncAlarm();
  if (await getAutoBadgeEnabled()) {
    await controller.refreshSelfBadge();
  } else {
    await controller.clearAll();
  }
});

chrome.runtime.onStartup.addListener(async () => {
  await syncAlarm();
  if (await getAutoBadgeEnabled()) {
    await controller.refreshSelfBadge();
  }
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === ALARM_NAME) {
    await controller.refreshSelfBadge();
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message !== 'object') return false;

  if (message.type === 'BADGE_UPDATE' && message.report) {
    controller
      .handleBadgeUpdate(message.report)
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }

  if (message.type === 'AUTO_BADGE_CHANGED') {
    controller
      .handleAutoBadgeChanged(Boolean(message.enabled))
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }

  return false;
});
