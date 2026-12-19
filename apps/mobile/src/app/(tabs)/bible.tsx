import { BibleProvider } from '../../db/bible-provider';
import { BibleScreen } from '../../features/bible/bible-screen';
export default function BibleRoute() {
  return (
    <BibleProvider>
      <BibleScreen />
    </BibleProvider>
  );
}
