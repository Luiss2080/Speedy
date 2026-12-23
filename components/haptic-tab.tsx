import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import * as Haptics from 'expo-haptics';

import { usePreferencias } from '../src/stores/usePreferencias';

/** Pestaña con una vibración suave al tocarla (si está activada en Preferencias). */
export function HapticTab(props: BottomTabBarButtonProps) {
  const vibracion = usePreferencias((s) => s.vibracion);
  return (
    <PlatformPressable
      {...props}
      onPressIn={(ev) => {
        if (vibracion && process.env.EXPO_OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
        props.onPressIn?.(ev);
      }}
    />
  );
}
