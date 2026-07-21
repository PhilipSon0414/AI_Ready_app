import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { Jua_400Regular } from '@expo-google-fonts/jua';
import {
  NotoSansKR_400Regular,
  NotoSansKR_500Medium,
  NotoSansKR_700Bold,
  NotoSansKR_900Black,
} from '@expo-google-fonts/noto-sans-kr';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { loadStore } from './store/useAppStore';
import { COLORS, FONTS } from './constants/theme';
import UnitsScreen from './screens/UnitsScreen';
import QuizScreen from './screens/QuizScreen';
import ReviewScreen from './screens/ReviewScreen';
import DashScreen from './screens/DashScreen';
import StatsScreen from './screens/StatsScreen';
import RobotScreen from './screens/RobotScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function UnitsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Units" component={UnitsScreen} />
      <Stack.Screen name="Quiz" component={QuizScreen} />
    </Stack.Navigator>
  );
}

function TabIcon({
  outline,
  filled,
  active,
}: {
  outline: string;
  filled: string;
  active: boolean;
}) {
  return (
    <MaterialCommunityIcons
      name={(active ? filled : outline) as any}
      size={24}
      color={active ? COLORS.primary : COLORS.faint}
    />
  );
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [fontsLoaded] = useFonts({
    Jua_400Regular,
    NotoSansKR_400Regular,
    NotoSansKR_500Medium,
    NotoSansKR_700Bold,
    NotoSansKR_900Black,
  });

  useEffect(() => {
    loadStore().finally(() => setReady(true));
  }, []);

  if (!ready || !fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.faint,
            tabBarStyle: {
              backgroundColor: COLORS.surface,
              borderTopWidth: 2,
              borderTopColor: COLORS.border,
              paddingBottom: 6,
              height: 72,
            },
            tabBarLabelStyle: {
              fontSize: 10,
              fontFamily: FONTS.bold,
            },
          }}
        >
          <Tab.Screen
            name="Robot"
            component={RobotScreen}
            options={{
              tabBarLabel: '로봇',
              tabBarIcon: ({ focused }) => (
                <TabIcon outline="robot-outline" filled="robot" active={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="Home"
            component={UnitsStack}
            options={{
              tabBarLabel: '학습',
              tabBarIcon: ({ focused }) => (
                <TabIcon outline="book-open-outline" filled="book-open-variant" active={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="Review"
            component={ReviewScreen}
            options={{
              tabBarLabel: '오답',
              tabBarIcon: ({ focused }) => (
                <TabIcon outline="note-edit-outline" filled="note-edit" active={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="Dashboard"
            component={DashScreen}
            options={{
              tabBarLabel: '기록',
              tabBarIcon: ({ focused }) => (
                <TabIcon outline="chart-line" filled="chart-line" active={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="Stats"
            component={StatsScreen}
            options={{
              tabBarLabel: '통계',
              tabBarIcon: ({ focused }) => (
                <TabIcon outline="trophy-outline" filled="trophy" active={focused} />
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bg },
});
