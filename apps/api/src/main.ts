import { ConfigService } from '@nestjs/config';
import type { Environment } from './config.js';
import { createApplication } from './application.js';

try {
  const app = await createApplication();
  const config = app.get<ConfigService<Environment, true>>(ConfigService);
  await app.listen(config.get('PORT', { infer: true }), config.get('HOST', { infer: true }));
} catch {
  // Startup details can include connection strings. Report configuration fields separately.
  console.error('Não foi possível iniciar a API. Confira as variáveis em apps/api/.env.');
  process.exitCode = 1;
}
