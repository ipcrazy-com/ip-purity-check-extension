import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const extDir = path.join(root, 'extension');
const distDir = path.join(root, 'dist');
fs.mkdirSync(distDir, { recursive: true });

const manifest = JSON.parse(
  fs.readFileSync(path.join(extDir, 'manifest.json'), 'utf8')
);
const zipName = `ip-purity-check-v${manifest.version}.zip`;
const zipPath = path.join(distDir, zipName);

if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

const pyScript = `
import os, zipfile, sys
ext_dir, zip_path = sys.argv[1], sys.argv[2]
count = 0
FIXED_DT = (2026, 1, 1, 0, 0, 0)
with zipfile.ZipFile(zip_path, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for root_dir, dirs, files in os.walk(ext_dir):
        dirs.sort()
        for f in sorted(files):
            if f.startswith('.') or f.endswith('.map'):
                continue
            full = os.path.join(root_dir, f)
            arc = os.path.relpath(full, ext_dir).replace(os.sep, '/')
            info = zipfile.ZipInfo(arc, date_time=FIXED_DT)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            with open(full, 'rb') as fp:
                zf.writestr(info, fp.read())
            count += 1
size = os.path.getsize(zip_path)
print(f"PACKED {zip_path} ({count} files, {size} bytes / {size/1024:.1f} KiB)")
`;

execFileSync('python', ['-c', pyScript, extDir, zipPath], { stdio: 'inherit' });

const sha256 = crypto
  .createHash('sha256')
  .update(fs.readFileSync(zipPath))
  .digest('hex');
fs.writeFileSync(
  path.join(distDir, 'SHA256SUMS.txt'),
  `${sha256}  ${zipName}\n`,
  'utf8'
);
console.log(`SHA-256: ${sha256}`);
