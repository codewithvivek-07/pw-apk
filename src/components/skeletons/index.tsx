// src/components/skeletons/index.tsx
import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import { Colors, Radius, Spacing } from '@/theme';

// ─── SHIMMER ATOM ─────────────────────────────────────────────────────────────
export const SkeletonBox: React.FC<{ width?: number | string; height?: number; radius?: number; style?: ViewStyle }> = ({
  width = '100%',
  height = 16,
  radius = Radius.sm,
  style,
}) => {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.8, { duration: 900 }),
      -1,
      true
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          backgroundColor: Colors.surfaceElevated,
          borderRadius: radius,
        },
        animStyle,
        style,
      ]}
    />
  );
};

// ─── BATCH CARD SKELETON ───────────────────────────────────────────────────────
export const BatchCardSkeleton: React.FC = () => (
  <View style={skeletonStyles.batchCard}>
    <SkeletonBox height={140} radius={12} style={{ marginBottom: Spacing.md }} />
    <SkeletonBox width="75%" height={14} style={{ marginBottom: 8 }} />
    <SkeletonBox width="50%" height={12} />
    <View style={skeletonStyles.batchCardFooter}>
      <SkeletonBox width={60} height={10} />
      <SkeletonBox width={80} height={28} radius={20} />
    </View>
  </View>
);

// ─── SCHEDULE CARD SKELETON ───────────────────────────────────────────────────
export const ScheduleCardSkeleton: React.FC = () => (
  <View style={skeletonStyles.scheduleCard}>
    <SkeletonBox height={112} radius={12} style={{ marginBottom: Spacing.sm }} />
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
      <SkeletonBox width={60} height={20} radius={8} />
      <SkeletonBox width={50} height={12} />
    </View>
    <SkeletonBox width="80%" height={12} />
  </View>
);

// ─── LIST ITEM SKELETON ─────────────────────────────────────────────────────
export const ListItemSkeleton: React.FC = () => (
  <View style={skeletonStyles.listItem}>
    <SkeletonBox width={44} height={44} radius={22} />
    <View style={{ flex: 1, marginLeft: Spacing.md, gap: 8 }}>
      <SkeletonBox height={14} width="70%" />
      <SkeletonBox height={11} width="45%" />
    </View>
  </View>
);

const skeletonStyles = StyleSheet.create({
  batchCard: {
    backgroundColor: Colors.surfaceCard,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    padding: Spacing.base,
    width: 200,
    marginRight: Spacing.md,
  },
  batchCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  scheduleCard: {
    backgroundColor: Colors.surfaceCard,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    padding: Spacing.md,
    width: 210,
    marginRight: Spacing.md,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    backgroundColor: Colors.surfaceCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    marginBottom: Spacing.md,
  },
});
