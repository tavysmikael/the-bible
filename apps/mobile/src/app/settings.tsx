import { HistorySettings } from '../features/history/history-settings';
import { Screen } from '../components/ui/screen';
import { ReadingPreferences } from '../features/settings/reading-preferences';
export default function SettingsRoute() {
  return (
    <Screen>
      <ReadingPreferences />
      <HistorySettings />
    </Screen>
  );
}
