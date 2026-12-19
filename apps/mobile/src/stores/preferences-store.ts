import { createStore } from 'zustand/vanilla';
import { z } from 'zod';

export const preferencesSchema = z.object({
  theme: z.enum(['system', 'light', 'dark', 'parchment']),
  font: z.enum(['garamond', 'lora', 'crimson']),
  fontSize: z.number().int().min(16).max(30),
  lineHeight: z.number().min(1.3).max(2),
  historyPaused: z.boolean().default(false),
  completionMs: z.number().int().min(1000).max(10000).default(2000),
  margin: z.number().int().min(12).max(40).default(24),
});
export type Preferences = z.infer<typeof preferencesSchema>;
export const defaultPreferences: Preferences = {
  theme: 'system',
  font: 'garamond',
  fontSize: 20,
  lineHeight: 1.6,
  margin: 24,
  historyPaused: false,
  completionMs: 2000,
};
export interface PreferencesStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}
const envelope = z.object({ version: z.literal(1), preferences: preferencesSchema });
const legacy = z.object({ version: z.literal(0), preferences: preferencesSchema.partial() });
export function decodePreferences(raw: string | null): Preferences {
  if (raw === null) return { ...defaultPreferences };
  const parsed: unknown = JSON.parse(raw);
  const current = envelope.safeParse(parsed);
  if (current.success) return current.data.preferences;
  const old = legacy.safeParse(parsed);
  if (old.success)
    return preferencesSchema.parse({ ...defaultPreferences, ...old.data.preferences });
  throw new Error('INVALID_PREFERENCES');
}
interface PreferencesState {
  preferences: Preferences;
  hydrated: boolean;
  storageError: boolean;
  hydrate: () => Promise<void>;
  update: (patch: Partial<Preferences>) => void;
  retrySave: () => Promise<void>;
}
export function createPreferencesStore(storage: PreferencesStorage) {
  // Serializar escritas impede que um ajuste antigo termine depois do mais recente.
  let pending = Promise.resolve();
  return createStore<PreferencesState>((set, get) => {
    function save(): Promise<void> {
      const data = JSON.stringify({ version: 1, preferences: get().preferences });
      pending = pending
        .then(() => storage.setItem('reading-preferences', data))
        .then(
          () => {
            set({ storageError: false });
          },
          () => {
            set({ storageError: true });
          },
        );
      return pending;
    }
    return {
      preferences: { ...defaultPreferences },
      hydrated: false,
      storageError: false,
      async hydrate() {
        if (get().hydrated) return;
        try {
          const preferences = decodePreferences(await storage.getItem('reading-preferences'));
          set({ preferences, hydrated: true, storageError: false });
        } catch {
          // Preservar os dados no disco permite nova tentativa em falhas temporárias.
          set({ hydrated: true, storageError: true });
        }
      },
      update(patch) {
        if (!get().hydrated) return;
        const next = preferencesSchema.safeParse({ ...get().preferences, ...patch });
        if (!next.success) return;
        set({ preferences: next.data });
        void save();
      },
      retrySave: save,
    };
  });
}
export type PreferencesStore = ReturnType<typeof createPreferencesStore>;
