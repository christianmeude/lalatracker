import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';

import { getDb } from '@/db/client';
import { seedIfEmpty } from '@/db/seed';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      getDb();
      seedIfEmpty();
    } catch (e) {
      console.warn('DB init failed', e);
    } finally {
      setReady(true);
      void SplashScreen.hideAsync();
    }
  }, []);

  if (!ready) return null;

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="add-entry" options={{ presentation: 'modal', title: 'Add Entry' }} />
    </Stack>
  );
}
