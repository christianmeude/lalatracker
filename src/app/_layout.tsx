import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { useFonts } from 'expo-font';

import { getDb } from '@/db/client';
import { seedIfEmpty } from '@/db/seed';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [fontsLoaded] = useFonts({
    'Bitter-SemiBold': require('../../assets/fonts/Bitter-SemiBold.ttf'),
    'Bitter-Bold': require('../../assets/fonts/Bitter-Bold.ttf'),
    'Bitter-ExtraBold': require('../../assets/fonts/Bitter-ExtraBold.ttf'),
    'RobotoMono-Regular': require('../../assets/fonts/RobotoMono-Regular.ttf'),
    'RobotoMono-Medium': require('../../assets/fonts/RobotoMono-Medium.ttf'),
    'RobotoMono-Bold': require('../../assets/fonts/RobotoMono-Bold.ttf'),
  });

  useEffect(() => {
    try {
      getDb();
      seedIfEmpty();
    } catch (e) {
      console.warn('DB init failed', e);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (ready && fontsLoaded) void SplashScreen.hideAsync();
  }, [ready, fontsLoaded]);

  if (!ready || !fontsLoaded) return null;

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="add-entry" options={{ presentation: 'modal', title: 'Add Entry' }} />
    </Stack>
  );
}
