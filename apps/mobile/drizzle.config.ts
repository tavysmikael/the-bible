import { defineConfig } from 'drizzle-kit';
export default defineConfig({
  dialect: 'sqlite',
  schema: './src/db/userdata/schema.ts',
  out: './drizzle',
});
