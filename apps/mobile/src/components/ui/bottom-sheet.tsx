import type { ComponentRef } from 'react';
import { useEffect, useRef, type PropsWithChildren, type RefObject } from 'react';
import { AccessibilityInfo, findNodeHandle, Modal, View, Text as NativeText } from 'react-native';
import GorhomBottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../design-system/theme-provider';
import { Text } from './text';
import { Button } from './button';

function focus(node: ComponentRef<typeof View> | null) {
  if (!node) return;
  const handle = findNodeHandle(node);
  if (handle != null) AccessibilityInfo.setAccessibilityFocus(handle);
}
export function BottomSheet({
  visible,
  title,
  onClose,
  restoreFocusRef,
  children,
}: PropsWithChildren<{
  visible: boolean;
  title: string;
  onClose: () => void;
  restoreFocusRef?: RefObject<ComponentRef<typeof View> | null>;
}>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const titleRef = useRef<ComponentRef<typeof NativeText>>(null);
  const wasVisible = useRef(false);
  useEffect(() => {
    if (wasVisible.current && !visible) {
      const timer = setTimeout(() => focus(restoreFocusRef?.current ?? null), 100);
      wasVisible.current = visible;
      return () => clearTimeout(timer);
    }
    wasVisible.current = visible;
  }, [visible, restoreFocusRef]);
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      onShow={() => focus(titleRef.current)}
      statusBarTranslucent
    >
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#00000080' }}>
        <GorhomBottomSheet
          index={0}
          snapPoints={['90%']}
          enableDynamicSizing={false}
          enablePanDownToClose
          onClose={onClose}
          topInset={insets.top}
          animateOnMount={false}
          backgroundStyle={{ backgroundColor: colors.bg }}
          handleIndicatorStyle={{ backgroundColor: colors.secondary }}
          handleComponent={null}
        >
          <BottomSheetScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              padding: 24,
              paddingBottom: Math.max(insets.bottom, 24),
              gap: 20,
            }}
            accessibilityViewIsModal
            importantForAccessibility="yes"
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <Text ref={titleRef} variant="heading" accessibilityRole="header">
                {title}
              </Text>
              <Button
                label={t('close')}
                accessibilityLabel={t('closePanel')}
                variant="quiet"
                onPress={onClose}
              />
            </View>
            {children}
          </BottomSheetScrollView>
        </GorhomBottomSheet>
      </GestureHandlerRootView>
    </Modal>
  );
}
