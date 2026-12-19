import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { z } from 'zod';
const root = fileURLToPath(new URL('../', import.meta.url));
const journal = z
  .object({
    entries: z.array(
      z.object({
        idx: z.number().int().nonnegative(),
        when: z.number().int(),
        tag: z.string().regex(/^[a-zA-Z0-9_-]+$/u),
        breakpoints: z.boolean(),
      }),
    ),
  })
  .parse(JSON.parse(await readFile(join(root, 'drizzle/meta/_journal.json'), 'utf8')) as unknown);
const migrations: Record<string, string> = {};
for (const entry of journal.entries)
  migrations[`m${String(entry.idx).padStart(4, '0')}`] = await readFile(
    join(root, `drizzle/${entry.tag}.sql`),
    'utf8',
  );
await mkdir(join(root, 'src/db/generated'), { recursive: true });
await writeFile(
  join(root, 'src/db/generated/migrations.ts'),
  `// Gerado de SQL versionado; não editar manualmente.\nexport default ${JSON.stringify({ journal, migrations }, null, 2)};\n`,
);
