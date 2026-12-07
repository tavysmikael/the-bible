import 'react-native-gesture-handler/jestSetup';

// Worklets precisa do mock oficial antes de o Router montar seu mock de animações.
jest.mock('react-native-worklets', () =>
  jest.requireActual<typeof import('react-native-worklets')>('react-native-worklets/src/mock'),
);
jest.mock('expo-system-ui', () => ({ setBackgroundColorAsync: jest.fn(() => Promise.resolve()) }));
jest.mock(
  'react-native-safe-area-context',
  () =>
    jest.requireActual<{ default: typeof import('react-native-safe-area-context') }>(
      'react-native-safe-area-context/jest/mock',
    ).default,
);
jest.mock(
  'expo-glass-effect',
  () => ({
    GlassView: jest.requireActual<typeof import('react-native')>('react-native').View,
    isLiquidGlassAvailable: () => false,
    isGlassEffectAPIAvailable: () => false,
  }),
  { virtual: true },
);
// Toolbars iOS são carregadas pelo Router mesmo usando apenas Drawer/Tabs.
// No Jest, renderizar o host como View mantém os filhos sem exigir um runtime iOS.
const { View } = jest.requireActual<typeof import('react-native')>('react-native');
const nativeCore = jest.requireMock<{ requireNativeViewManager: (name: string) => typeof View }>(
  'expo-modules-core',
);
jest.spyOn(nativeCore, 'requireNativeViewManager').mockReturnValue(View);
jest.mock('@gorhom/bottom-sheet', () => ({
  __esModule: true,
  ...jest.requireActual<typeof import('@gorhom/bottom-sheet')>('@gorhom/bottom-sheet/mock'),
}));
