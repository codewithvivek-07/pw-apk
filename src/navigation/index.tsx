// src/navigation/index.tsx
import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Dimensions, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { Colors, Typography, Spacing, Radius } from '@/theme';
import { useStore } from '@/store/useStore';
import { getAboutMe } from '@/services/api';

// Screens
import OnboardingScreen from '@/screens/auth/OnboardingScreen';
import LoginScreen from '@/screens/auth/LoginScreen';
import HomeScreen from '@/screens/home/HomeScreen';
import BatchesScreen from '@/screens/batches/BatchesScreen';
import MyBatchesScreen from '@/screens/batches/MyBatchesScreen';
import BatchDetailScreen from '@/screens/batches/BatchDetailScreen';
import SubjectDetailScreen from '@/screens/batches/SubjectDetailScreen';
import WatchScreen from '@/screens/watch/WatchScreen';
import ProfileScreen from '@/screens/profile/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const { width } = Dimensions.get('window');

// ─── CUSTOM TAB BAR ─────────────────────────────────────────────────────────
interface TabItem {
  name: string;
  icon: string;
  activeIcon: string;
  label: string;
}

const TABS: TabItem[] = [
  { name: 'Home', icon: '⌂', activeIcon: '⌂', label: 'Home' },
  { name: 'Batches', icon: '⊟', activeIcon: '⊟', label: 'Browse' },
  { name: 'MyBatches', icon: '★', activeIcon: '★', label: 'My Batches' },
  { name: 'Profile', icon: '◉', activeIcon: '◉', label: 'Profile' },
];

const TabBarIcon: React.FC<{ tab: TabItem; focused: boolean; index: number }> = ({ tab, focused }) => {
  const scale = useSharedValue(focused ? 1 : 0.85);
  const dotOpacity = useSharedValue(focused ? 1 : 0);

  React.useEffect(() => {
    scale.value = withSpring(focused ? 1 : 0.85, { damping: 12 });
    dotOpacity.value = withTiming(focused ? 1 : 0, { duration: 200 });
  }, [focused]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const dotStyle = useAnimatedStyle(() => ({
    opacity: dotOpacity.value,
  }));

  return (
    <View style={tabStyles.iconWrapper}>
      <Animated.View style={[tabStyles.iconContainer, focused && tabStyles.iconContainerActive, animStyle]}>
        <Text style={[tabStyles.iconText, focused && tabStyles.iconTextActive]}>
          {focused ? tab.activeIcon : tab.icon}
        </Text>
      </Animated.View>
      <Text style={[tabStyles.tabLabel, focused && tabStyles.tabLabelActive]}>
        {tab.label}
      </Text>
      <Animated.View style={[tabStyles.dot, dotStyle]} />
    </View>
  );
};

const CustomTabBar: React.FC<any> = ({ state, descriptors, navigation }) => (
  <View style={tabStyles.container}>
    <LinearGradient
      colors={['transparent', Colors.background]}
      style={tabStyles.gradient}
    />
    <View style={tabStyles.tabBar}>
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        const tab = TABS[index];
        if (!tab) return null;

        return (
          <TouchableOpacity
            key={route.key}
            style={tabStyles.tabItem}
            activeOpacity={0.7}
            onPress={() => {
              if (!focused) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                navigation.navigate(route.name);
              }
            }}
          >
            <TabBarIcon tab={tab} focused={focused} index={index} />
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
);

// ─── MAIN TAB NAVIGATOR ─────────────────────────────────────────────────────
const MainTabs: React.FC = () => (
  <Tab.Navigator
    tabBar={(props) => <CustomTabBar {...props} />}
    screenOptions={{
      headerStyle: {
        backgroundColor: Colors.background,
        shadowColor: 'transparent',
        elevation: 0,
      },
      headerTitleStyle: {
        color: Colors.text,
        fontSize: Typography.lg,
        fontWeight: Typography.bold,
      },
      headerTintColor: Colors.text,
    }}
  >
    <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Dashboard' }} />
    <Tab.Screen name="Batches" component={BatchesScreen} options={{ title: 'Browse Batches' }} />
    <Tab.Screen name="MyBatches" component={MyBatchesScreen} options={{ title: 'My Batches' }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
  </Tab.Navigator>
);

// ─── ROOT NAVIGATOR ──────────────────────────────────────────────────────────
const AppNavigator: React.FC = () => {
  const { isAuthenticated, initializeAuth, setEnrolledBatches, setSelectedBatch, enrolledBatches } = useStore();
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const init = async () => {
      await initializeAuth();
      setInitializing(false);
    };
    init();
  }, []);

  // Load enrolled batches after auth
  useEffect(() => {
    if (isAuthenticated && enrolledBatches.length === 0) {
      loadEnrolledBatches();
    }
  }, [isAuthenticated]);

  const loadEnrolledBatches = async () => {
    try {
      const res = await getAboutMe();
      const batches = res.data?.enrolledBatches || [];
      setEnrolledBatches(batches);
      if (batches.length > 0 && !useStore.getState().selectedBatch) {
        setSelectedBatch(batches[0]);
      }
    } catch {}
  };

  if (initializing) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: Colors.background,
          },
          headerTitleStyle: {
            color: Colors.text,
            fontSize: Typography.lg,
            fontWeight: '700',
          },
          headerTintColor: Colors.accent,
          contentStyle: { backgroundColor: Colors.background },
          animation: 'slide_from_right',
        }}
      >
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen
              name="BatchDetail"
              component={BatchDetailScreen}
              options={({ route }: any) => ({
                title: route.params?.batchName || 'Batch',
                headerBackTitle: '',
              })}
            />
            <Stack.Screen
              name="SubjectDetail"
              component={SubjectDetailScreen}
              options={({ route }: any) => ({
                title: route.params?.subjectName || 'Subject',
                headerBackTitle: '',
              })}
            />
            <Stack.Screen
              name="Watch"
              component={WatchScreen}
              options={{
                headerShown: false,
                animation: 'slide_from_bottom',
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

// ─── TAB STYLES ─────────────────────────────────────────────────────────────
const tabStyles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  gradient: {
    position: 'absolute',
    top: -20,
    left: 0,
    right: 0,
    height: 30,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
    paddingBottom: Platform.OS === 'ios' ? 20 : Spacing.md,
    paddingHorizontal: Spacing.base,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
  },
  iconWrapper: {
    alignItems: 'center',
    gap: 2,
  },
  iconContainer: {
    width: 40,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainerActive: {
    backgroundColor: Colors.accentDim,
  },
  iconText: {
    fontSize: 18,
    color: Colors.textMuted,
  },
  iconTextActive: {
    color: Colors.accent,
  },
  tabLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  tabLabelActive: {
    color: Colors.accent,
    fontWeight: '700',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.accent,
    marginTop: 1,
  },
});

export default AppNavigator;
