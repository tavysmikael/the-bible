import type { ComponentRef } from 'react';
import { createContext, useContext, useState, type PropsWithChildren, type RefObject } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { BottomSheet } from '../ui/bottom-sheet';
import { Text } from '../ui/text';
import { Button } from '../ui/button';
import { ReadingPreferences } from '../../features/settings/reading-preferences';

type Panel = 'theme' | 'font' | 'profile';
const Context = createContext<
  (panel: Panel, origin?: RefObject<ComponentRef<typeof View> | null>) => void
>(() => undefined);
export const usePanels = () => useContext(Context);
export function PanelsProvider({ children }: PropsWithChildren) {
  const { t } = useTranslation();
  const router = useRouter();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [origin, setOrigin] = useState<RefObject<ComponentRef<typeof View> | null> | undefined>();
  return (
    <Context
      value={(next, source) => {
        setOrigin(source);
        setPanel(next);
      }}
    >
      {children}
      <BottomSheet
        visible={panel !== null}
        title={t(panel ?? 'profile')}
        onClose={() => setPanel(null)}
        {...(origin ? { restoreFocusRef: origin } : {})}
      >
        {panel === 'profile' ? (
          <View style={{ gap: 20 }}>
            <Text>{t('profileDescription')}</Text>
            <Button
              label={t('login')}
              onPress={() => {
                setPanel(null);
                router.navigate('/login');
              }}
            />
          </View>
        ) : (
          panel && <ReadingPreferences section={panel} />
        )}
      </BottomSheet>
    </Context>
  );
}
