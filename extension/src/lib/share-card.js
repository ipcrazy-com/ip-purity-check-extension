import { formatRdapSummary, gradeMeta } from './purity.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitText(ctx, raw, maxWidth) {
  const str = String(raw || '--');
  if (ctx.measureText(str).width <= maxWidth) return str;
  let out = str;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

export function renderShareCardDataUrl(report, envAudit, labels) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 1200, 630);
  grad.addColorStop(0, '#f4f8ff');
  grad.addColorStop(1, '#ffffff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 630);

  roundRect(ctx, 48, 44, 1104, 542, 24);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#dbe4f0';
  ctx.stroke();

  const gm = gradeMeta(report.grade, report.networkClass);

  // Header brand
  ctx.fillStyle = '#2563eb';
  roundRect(ctx, 88, 82, 248, 38, 19);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('IP Purity Check · IPCrazy', 108, 107);

  ctx.fillStyle = '#64748b';
  ctx.font = '600 17px ui-monospace, Consolas, monospace';
  const ts =
    (report.checkedAt || new Date().toISOString()).slice(0, 19).replace('T', ' ') +
    ' UTC';
  ctx.fillText(ts, 860, 107);

  // Score circle
  const cx = 178;
  const cy = 248;
  ctx.beginPath();
  ctx.arc(cx, cy, 82, 0, Math.PI * 2);
  ctx.fillStyle = gm.bg;
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = gm.color;
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.font = '800 54px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(String(report.purityScore ?? 0), cx, cy + 12);
  ctx.fillStyle = gm.color;
  ctx.font = '700 19px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(`${labels.gradePrefix || 'Grade'} ${gm.grade}`, cx, cy + 44);
  ctx.textAlign = 'left';

  // IP & Location
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 42px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  ctx.fillText(fitText(ctx, report.ip || '--', 800), 306, 206);

  const locationStr = [report.geo?.city, report.geo?.region, report.geo?.country]
    .filter(Boolean)
    .join(', ');
  ctx.fillStyle = '#334155';
  ctx.font = '600 23px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(
    fitText(ctx, `${report.geo?.countryCode || '--'} · ${locationStr || 'Unknown'}`, 800),
    306,
    246
  );

  ctx.fillStyle = '#64748b';
  ctx.font = '500 19px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(
    fitText(ctx, `${report.geo?.isp || '--'} (${report.geo?.asn || '--'})`, 800),
    306,
    280
  );

  // Wrapping status pills safely inside card bounds (max right edge 1120)
  const pills = [
    {
      text: labels.alignment,
      fg: report.geoAlignment === 'native' ? '#047857' : '#b45309',
      bg: report.geoAlignment === 'native' ? '#ecfdf5' : '#fffbeb',
    },
    {
      text: labels.networkClass,
      fg: report.networkClass === 'datacenter' ? '#b91c1c' : '#1d4ed8',
      bg: report.networkClass === 'datacenter' ? '#fef2f2' : '#eff6ff',
    },
    {
      text: labels.dnsbl,
      fg:
        (report.dnsbl?.total || 0) === 0
          ? '#475569'
          : (report.dnsbl?.listed || 0) === 0
            ? '#047857'
            : '#b91c1c',
      bg:
        (report.dnsbl?.total || 0) === 0
          ? '#e2e8f0'
          : (report.dnsbl?.listed || 0) === 0
            ? '#ecfdf5'
            : '#fef2f2',
    },
  ];

  let px = 306;
  let py = 302;
  ctx.font = '700 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  for (const pill of pills) {
    const labelTxt = fitText(ctx, pill.text, 340);
    const tw = Math.ceil(ctx.measureText(labelTxt).width) + 32;
    if (px + tw > 1116) {
      px = 306;
      py += 44;
    }
    roundRect(ctx, px, py, tw, 36, 18);
    ctx.fillStyle = pill.bg;
    ctx.fill();
    ctx.fillStyle = pill.fg;
    ctx.fillText(labelTxt, px + 16, py + 24);
    px += tw + 10;
  }

  const rdapSummary = formatRdapSummary(report.rdap);
  const cards = [
    {
      k: labels.labelRdap || 'RDAP',
      v: rdapSummary.countryCode,
    },
    {
      k: labels.envWebrtc || 'WebRTC',
      v: envAudit?.webrtcLabel || labels.matchUnknown || 'N/A',
    },
    {
      k: labels.envTimezone || 'Timezone',
      v: envAudit?.tzLabel || labels.matchUnknown || 'N/A',
    },
    {
      k: labels.envLanguage || 'Language',
      v: envAudit?.langLabel || labels.matchUnknown || 'N/A',
    },
  ];

  cards.forEach((c, idx) => {
    const bx = 88 + idx * 260;
    roundRect(ctx, bx, 408, 240, 96, 14);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(fitText(ctx, String(c.k).toUpperCase(), 200), bx + 18, 438);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 19px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(fitText(ctx, c.v, 200), bx + 18, 476);
  });

  ctx.fillStyle = '#64748b';
  ctx.font = '600 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(
    'Checked by IP Purity Check by IPCrazy · ipcrazy.com/tools/ip-purity-check',
    88,
    552
  );

  return canvas.toDataURL('image/png');
}
