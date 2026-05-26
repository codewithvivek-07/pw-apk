// src/screens/auth/OnboardingScreen.tsx
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, Radius } from '@/theme';
import { PrimaryButton } from '@/components/common';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

const DOT_COUNT = 24;
function buildDots() {
  return Array.from({ length: DOT_COUNT }, (_, i) => ({
    id: i,
    x: Math.random() * width,
    y: Math.random() * height,
    size: Math.random() * 3 + 1,
    opacity: Math.random() * 0.3 + 0.05,
  }));
}

const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dots = useRef(buildDots()).current;

  // Animation values
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.7);
  const titleOpacity = useSharedValue(0);
  const titleY = useSharedValue(30);
  const subtitleOpacity = useSharedValue(0);
  const cardOpacity = useSharedValue(0);
  const cardY = useSharedValue(60);
  const accentLineW = useSharedValue(0);

  useEffect(() => {
    StatusBar.setBarStyle('light-content');
    StatusBar.setBackgroundColor('#0A0A0A');

    // Orchestrate entrance
    logoOpacity.value = withDelay(300, withTiming(1, { duration: 700 }));
    logoScale.value = withDelay(300, withSpring(1, { damping: 12, stiffness: 80 }));
    accentLineW.value = withDelay(600, withTiming(80, { duration: 600 }));
    titleOpacity.value = withDelay(700, withTiming(1, { duration: 600 }));
    titleY.value = withDelay(700, withSpring(0, { damping: 14 }));
    subtitleOpacity.value = withDelay(1000, withTiming(1, { duration: 600 }));
    cardOpacity.value = withDelay(1200, withTiming(1, { duration: 700 }));
    cardY.value = withDelay(1200, withSpring(0, { damping: 14 }));
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({ opacity: subtitleOpacity.value }));

  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardY.value }],
  }));

  const accentLineStyle = useAnimatedStyle(() => ({ width: accentLineW.value }));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0A" />

      {/* Radial glow */}
      <LinearGradient
        colors={['rgba(255,49,49,0.08)', 'transparent']}
        style={styles.radialGlow}
      />

      {/* Background dots */}
      {dots.map((d) => (
        <View
          key={d.id}
          style={[
            styles.dot,
            { left: d.x, top: d.y, width: d.size, height: d.size, opacity: d.opacity },
          ]}
        />
      ))}

      {/* Logo area */}
      <View style={styles.heroSection}>
        <Animated.View style={[styles.logoBox, logoStyle]}>
          <LinearGradient
            colors={['#FF3131', '#CC0000']}
            style={styles.logoGradient}
          >
            <Text style={styles.logoLetter}>C</Text>
          </LinearGradient>
        </Animated.View>

        <Animated.View style={[styles.accentLine, accentLineStyle]} />

        <Animated.Text style={[styles.appName, titleStyle]}>
          CODEWITH-VIVEK
        </Animated.Text>

        <Animated.Text style={[styles.tagline, subtitleStyle]}>
          Your premium learning platform.{'\n'}Study smarter, not harder.
        </Animated.Text>
      </View>

      {/* Feature pills */}
      <Animated.View style={[styles.featurePills, cardStyle]}>
        {['100% Free', 'All Batches', 'HD Videos', 'Live Classes'].map((f) => (
          <View key={f} style={styles.pill}>
            <Text style={styles.pillText}>{f}</Text>
          </View>
        ))}
      </Animated.View>

      {/* CTA Card */}
      <Animated.View style={[styles.ctaCard, cardStyle]}>
        <View style={styles.ctaBorder} />
        <PrimaryButton
          title="Get Started"
          onPress={() => navigation.navigate('Login')}
          style={styles.ctaButton}
        />
        <Text style={styles.ctaNote}>Phone number required • Free to use</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radialGlow: {
    position: 'absolute',
    top: -100,
    left: -100,
    width: 500,
    height: 500,
    borderRadius: 250,
  },
  dot: {
    position: 'absolute',
    borderRadius: 99,
    backgroundColor: '#FFFFFF',
  },
  heroSection: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingTop: 80,
  },
  logoBox: {
    width: 88,
    height: 88,
    borderRadius: 28,
    marginBottom: Spacing.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: `${Colors.accent}30`,
  },
  logoGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: {
    fontSize: 44,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  accentLine: {
    height: 2,
    backgroundColor: Colors.accent,
    borderRadius: 1,
    marginBottom: Spacing.lg,
  },
  appName: {
    fontSize: Typography.xl + 2,
    fontWeight: Typography.extrabold,
    color: Colors.text,
    letterSpacing: 3,
    marginBottom: Spacing.md,
  },
  tagline: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: Spacing.xl,
  },
  featurePills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  pill: {
    backgroundColor: Colors.glass,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  pillText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
  },
  ctaCard: {
    width: width - Spacing.base * 2,
    backgroundColor: Colors.surfaceCard,
    borderRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    padding: Spacing.xl,
    marginBottom: Spacing.xxxl,
    alignItems: 'center',
  },
  ctaBorder: {
    position: 'absolute',
    top: 0,
    left: 40,
    right: 40,
    height: 1,
    backgroundColor: Colors.accent,
    opacity: 0.6,
  },
  ctaButton: { width: '100%' },
  ctaNote: {
    marginTop: Spacing.base,
    color: Colors.textMuted,
    fontSize: Typography.xs,
    textAlign: 'center',
  },
});

export default OnboardingScreen;
