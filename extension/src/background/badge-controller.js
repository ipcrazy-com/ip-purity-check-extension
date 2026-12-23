import { badgeForReport } from '../lib/purity.js';

export function createBadgeController(deps) {
  const {
    fetchPurityReport,
    getAutoBadgeEnabled,
    getLastBadgeReport,
    saveLastBadgeReport,
    restoreLastBadgeReport,
    clearLastBadgeReport,
    syncAlarm,
    setBadge,
    clearBadge,
  } = deps;

  let badgeEpoch = 0;
  let activeRefreshController = null;
  let badgeOpQueue = Promise.resolve();

  function enqueue(fn) {
    badgeOpQueue = badgeOpQueue.then(fn, fn);
    return badgeOpQueue;
  }

  async function applyBadge(report) {
    const { text, color } = badgeForReport(report);
    const cc = report?.geo?.countryCode || '--';
    const city = report?.geo?.city ? `, ${report.geo.city}` : '';
    const title =
      report && report.ip
        ? `IP Purity Check: ${report.ip} (${cc}${city}) · ${report.purityScore}/100 (Grade ${report.grade})`
        : 'IP Purity Check by IPCrazy';
    await setBadge({ text, color, title });
  }

  async function refreshSelfBadge() {
    const myEpoch = badgeEpoch;
    if (!(await getAutoBadgeEnabled()) || myEpoch !== badgeEpoch) {
      await enqueue(async () => {
        if (myEpoch === badgeEpoch && !(await getAutoBadgeEnabled())) {
          await clearLastBadgeReport();
          await clearBadge();
        }
      });
      return;
    }

    if (activeRefreshController) {
      activeRefreshController.abort();
    }
    const controller = new AbortController();
    activeRefreshController = controller;

    try {
      const { report, latencyMs } = await fetchPurityReport('', {
        timeoutMs: 12_000,
        signal: controller.signal,
      });

      await enqueue(async () => {
        if (myEpoch !== badgeEpoch || !(await getAutoBadgeEnabled())) {
          return;
        }
        const prevSnapshot = await getLastBadgeReport();
        if (myEpoch !== badgeEpoch || !(await getAutoBadgeEnabled())) {
          return;
        }
        await saveLastBadgeReport(report, latencyMs);
        const stillEnabled = await getAutoBadgeEnabled();
        if (myEpoch !== badgeEpoch || !stillEnabled) {
          if (!stillEnabled) {
            await clearLastBadgeReport();
          } else {
            await restoreLastBadgeReport(prevSnapshot);
          }
          await clearBadge();
          return;
        }
        await applyBadge(report);
      });
    } catch {
      if (controller.signal.aborted || myEpoch !== badgeEpoch) return;
      await enqueue(async () => {
        if (myEpoch !== badgeEpoch || !(await getAutoBadgeEnabled())) {
          return;
        }
        const cached = await getLastBadgeReport();
        if (cached?.report && myEpoch === badgeEpoch && (await getAutoBadgeEnabled())) {
          await applyBadge(cached.report);
        }
      });
    } finally {
      if (activeRefreshController === controller) {
        activeRefreshController = null;
      }
    }
  }

  function handleBadgeUpdate(report) {
    const myEpoch = badgeEpoch;
    return enqueue(async () => {
      if (myEpoch !== badgeEpoch || !(await getAutoBadgeEnabled())) {
        await clearBadge();
        return;
      }
      await applyBadge(report);
    });
  }

  function handleAutoBadgeChanged(enabled) {
    badgeEpoch += 1;
    if (activeRefreshController) {
      activeRefreshController.abort();
      activeRefreshController = null;
    }
    const myEpoch = badgeEpoch;
    return enqueue(async () => {
      if (myEpoch !== badgeEpoch) return;
      await syncAlarm();
      if (!enabled) {
        await clearLastBadgeReport();
        await clearBadge();
      }
    }).then(() =>
      enabled && myEpoch === badgeEpoch ? refreshSelfBadge() : undefined
    );
  }

  return {
    refreshSelfBadge,
    handleBadgeUpdate,
    handleAutoBadgeChanged,
    clearAll: () =>
      enqueue(async () => {
        await clearLastBadgeReport();
        await clearBadge();
      }),
  };
}
