import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const rootEnv = resolve(root, '.env');
// Never replace credentials already used by an existing volume.
if (!existsSync(rootEnv)) {
  const password = randomBytes(32).toString('hex');
  writeFileSync(rootEnv, `POSTGRES_PASSWORD=${password}\n`, { mode: 0o600, flag: 'wx' });
}
const password = /^POSTGRES_PASSWORD=(.+)$/m.exec(readFileSync(rootEnv, 'utf8'))?.[1];
const apiEnv = resolve(root, 'apps/api/.env');
if (!existsSync(apiEnv)) {
  if (!password) throw new Error('Defina POSTGRES_PASSWORD no .env local antes de continuar.');
  writeFileSync(
    apiEnv,
    `DATABASE_URL=postgresql://biblia:${encodeURIComponent(password)}@localhost:54329/biblia\nPORT=3000\nHOST=0.0.0.0\nLOG_LEVEL=info\nNODE_ENV=development\n`,
    { mode: 0o600, flag: 'wx' },
  );
}
