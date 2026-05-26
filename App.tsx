// App.tsx
import 'react-native-gesture-handler';
import React, { useEffect, useCallback } from 'react';
import { StatusBar, LogBox } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AppNavigator from '@/navigation';
import { Colors } from '@/theme';

// Keep splash visible until we're ready
SplashScreen.preventAutoHideAsync().catch(() => {});

// Suppress known non-critical warnings
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
  'Sending `onAnimatedValueUpdate`',
]);

export default function App() {
  useEffect(() => {
    // Set system UI background
    SystemUI.setBackgroundColorAsync(Colors.background);
    StatusBar.setBarStyle('light-content');
    StatusBar.setBackgroundColor(Colors.background);

    // Short artificial delay for splash UX, then hide
    const timer = setTimeout(async () => {
      await SplashScreen.hideAsync();
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar
          barStyle="light-content"
          backgroundColor={Colors.background}
          translucent={false}
        />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
