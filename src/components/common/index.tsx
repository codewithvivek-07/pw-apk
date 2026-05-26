// src/components/common/index.tsx
import React, { ReactNode } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';

// ─── GLASS CARD ──────────────────────────────────────────────────────────────
interface GlassCardProps {
  children: ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  noPad?: boolean;
}
export const GlassCard: React.FC<GlassCardProps> = ({ children, style, onPress, noPad }) => {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const content = (
    <Animated.View
      style={[
        styles.glassCard,
        noPad && { padding: 0 },
        style,
        animStyle,
      ]}
    >
      {children}
    </Animated.View>
  );

  if (!onPress) return content;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.97, { damping: 15 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 15 }); }}
    >
      {content}
    </TouchableOpacity>
  );
};

// ─── PRIMARY BUTTON ───────────────────────────────────────────────────────────
interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  variant?: 'filled' | 'outline' | 'ghost';
  icon?: ReactNode;
}
export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  onPress,
  loading,
  disabled,
  style,
  textStyle,
  variant = 'filled',
  icon,
}) => {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      disabled={disabled || loading}
      onPressIn={() => { scale.value = withSpring(0.96, { damping: 15 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 15 }); }}
    >
      <Animated.View style={animStyle}>
        {variant === 'filled' ? (
          <LinearGradient
            colors={['#FF4444', '#FF3131', '#CC0000']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.button,
              (disabled || loading) && styles.buttonDisabled,
              style,
              Shadows.accent,
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <View style={styles.buttonInner}>
                {icon}
                <Text style={[styles.buttonText, textStyle]}>{title}</Text>
              </View>
            )}
          </LinearGradient>
        ) : (
          <View
            style={[
              styles.button,
              variant === 'outline' && styles.buttonOutline,
              variant === 'ghost' && styles.buttonGhost,
              (disabled || loading) && styles.buttonDisabled,
              style,
            ]}
          >
            {loading ? (
              <ActivityIndicator color={variant === 'ghost' ? Colors.text : Colors.accent} size="small" />
            ) : (
              <View style={styles.buttonInner}>
                {icon}
                <Text style={[
                  styles.buttonText,
                  variant === 'outline' && { color: Colors.accent },
                  variant === 'ghost' && { color: Colors.textSecondary },
                  textStyle,
                ]}>
                  {title}
                </Text>
              </View>
            )}
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

// ─── CHIP / BADGE ─────────────────────────────────────────────────────────────
interface ChipProps {
  label: string;
  color?: string;
  bgColor?: string;
}
export const Chip: React.FC<ChipProps> = ({ label, color = Colors.accent, bgColor }) => (
  <View style={[styles.chip, { backgroundColor: bgColor || `${color}20`, borderColor: `${color}40` }]}>
    <Text style={[styles.chipText, { color }]}>{label.toUpperCase()}</Text>
  </View>
);

// ─── DIVIDER ─────────────────────────────────────────────────────────────────
export const Divider: React.FC<{ style?: ViewStyle }> = ({ style }) => (
  <View style={[styles.divider, style]} />
);

// ─── SECTION HEADER ──────────────────────────────────────────────────────────
interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}
export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle, right }) => (
  <View style={styles.sectionHeader}>
    <View style={{ flex: 1 }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    </View>
    {right}
  </View>
);

// ─── EMPTY STATE ─────────────────────────────────────────────────────────────
interface EmptyStateProps {
  icon?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}
export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, subtitle, action }) => (
  <View style={styles.emptyState}>
    {icon && <Text style={styles.emptyIcon}>{icon}</Text>}
    <Text style={styles.emptyTitle}>{title}</Text>
    {subtitle && <Text style={styles.emptySubtitle}>{subtitle}</Text>}
    {action && <View style={{ marginTop: Spacing.base }}>{action}</View>}
  </View>
);

// ─── TAG PILL ─────────────────────────────────────────────────────────────────
export const LiveTag: React.FC<{ tag: string }> = ({ tag }) => {
  const upper = tag?.toUpperCase() || '';
  const config: Record<string, { color: string; label: string }> = {
    LIVE: { color: Colors.live, label: '● LIVE' },
    UPCOMING: { color: Colors.upcoming, label: '◆ UPCOMING' },
    ENDED: { color: Colors.ended, label: '✓ ENDED' },
  };
  const c = config[upper] || { color: Colors.textSecondary, label: upper };
  return <Chip label={c.label} color={c.color} />;
};

const styles = StyleSheet.create({
  glassCard: {
    backgroundColor: Colors.surfaceCard,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    padding: Spacing.base,
    ...Shadows.md,
  },
  button: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md + 2,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  buttonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.accent,
  },
  buttonGhost: {
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonInner: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  buttonText: {
    color: Colors.text,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    letterSpacing: 0.3,
  },
  chip: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  chipText: {
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.base,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.base,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.text,
    letterSpacing: 0.2,
  },
  sectionSubtitle: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.base },
  emptyTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.text,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.sm,
    lineHeight: 20,
  },
});
