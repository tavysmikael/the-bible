import { SafeAreaView } from 'react-native-safe-area-context';
import { HistoryList } from '../features/history/history-ui';
import { useTheme } from '../design-system/theme-provider';
export default function HistoryRoute() {
  const { colors } = useTheme();
  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={{ flex: 1, backgroundColor: colors.bg }}
    >
      <HistoryList />
    </SafeAreaView>
  );
}
