import { Tabs } from 'expo-router';

import { Fonts, Paper } from '@/constants/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShadowVisible: false,
        headerTintColor: Paper.text,
        headerTitleStyle: { fontFamily: Fonts.display, fontSize: 22, color: Paper.text },
        tabBarStyle: { backgroundColor: Paper.background, borderTopColor: Paper.rule },
        tabBarActiveTintColor: Paper.text,
        tabBarInactiveTintColor: Paper.textSecondary,
        tabBarLabelStyle: { fontFamily: Fonts.monoMedium, fontSize: 12 },
        // Text-only tabs: no icon glyphs, the mono labels carry navigation.
        tabBarIcon: () => null,
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Ledger', headerStyle: { backgroundColor: Paper.background } }}
      />
      <Tabs.Screen
        name="wallet"
        options={{ title: 'Wallet', headerStyle: { backgroundColor: Paper.walletStock } }}
      />
      <Tabs.Screen
        name="bin"
        options={{ title: 'Recycle Bin', headerStyle: { backgroundColor: Paper.binStock } }}
      />
    </Tabs>
  );
}
