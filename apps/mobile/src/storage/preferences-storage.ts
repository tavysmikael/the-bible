import { SQLiteStorage } from 'expo-sqlite/kv-store';
import { withDeadline } from '../providers/boot';
import type { PreferencesStorage } from '../stores/preferences-store';

// A tabela interna KV não participa das futuras migrações das tabelas de domínio.
const sqlite = new SQLiteStorage('userdata.db');
export const preferencesStorage: PreferencesStorage = {
  getItem: (key) => withDeadline(sqlite.getItem(key)),
  setItem: (key, value) => sqlite.setItem(key, value),
};
