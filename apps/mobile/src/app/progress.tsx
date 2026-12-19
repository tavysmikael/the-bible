import { BibleProvider } from '../db/bible-provider';
import { ProgressScreen } from '../features/history/progress-screen';
export default function ProgressRoute() {
  return (
    <BibleProvider>
      <ProgressScreen />
    </BibleProvider>
  );
}
