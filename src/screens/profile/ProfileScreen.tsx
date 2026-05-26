import ENV from '@/config/env';
// src/screens/profile/ProfileScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, Switch, Alert, Linking,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { GlassCard, Divider } from '@/components/common';
import { useStore } from '@/store/useStore';
import { authLogout, getAboutMe } from '@/services/api';
import { useNavigation } from '@react-navigation/native';

interface SettingRowProps {
  icon: string;
  label: string;
  sublabel?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  danger?: boolean;
}

const SettingRow: React.FC<SettingRowProps> = ({
  icon, label, sublabel, onPress, rightElement, danger,
}) => (
  <TouchableOpacity
    style={styles.settingRow}
    onPress={onPress}
    activeOpacity={onPress ? 0.7 : 1}
  >
    <View style={[styles.settingIcon, danger && styles.settingIconDanger]}>
      <Text style={styles.settingIconText}>{icon}</Text>
    </View>
    <View style={styles.settingLabel}>
      <Text style={[styles.settingLabelText, danger && { color: Colors.error }]}>{label}</Text>
      {sublabel && <Text style={styles.settingSubLabel}>{sublabel}</Text>}
    </View>
    {rightElement || (onPress && <Text style={styles.settingArrow}>›</Text>)}
  </TouchableOpacity>
);

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user, logout, serverInfo, enrolledBatches } = useStore();
  const [refreshingUser, setRefreshingUser] = useState(false);
  const [detailUser, setDetailUser] = useState<any>(user);

  useEffect(() => {
    StatusBar.setBarStyle('light-content');
    loadUserDetails();
  }, []);

  const loadUserDetails = async () => {
    try {
      const res = await getAboutMe();
      if (res.data?.user) setDetailUser(res.data.user);
    } catch {}
  };

  const handleLogout = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try { await authLogout(); } catch {}
            await logout();
            navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
          },
        },
      ]
    );
  };

  const displayName = detailUser?.name || user?.name || 'User';
  const phone = detailUser?.phoneNo || user?.phoneNo || '';
  const email = detailUser?.email || user?.email || '';
  const tag = detailUser?.tag || user?.tag || 'user';

  const initial = displayName[0]?.toUpperCase() || 'U';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* Profile header */}
        <Animated.View entering={FadeInDown.duration(500)} style={styles.profileHeader}>
          <LinearGradient
            colors={['rgba(255,49,49,0.06)', 'transparent']}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={['#FF4444', '#CC0000']}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{initial}</Text>
            </LinearGradient>
            {tag === 'admin' && (
              <View style={styles.adminBadge}>
                <Text style={styles.adminBadgeText}>ADMIN</Text>
              </View>
            )}
          </View>

          <Text style={styles.userName}>{displayName}</Text>
          {phone ? <Text style={styles.userPhone}>+91 {phone}</Text> : null}
          {email ? <Text style={styles.userEmail}>{email}</Text> : null}

          {/* Stats row */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{enrolledBatches.length}</Text>
              <Text style={styles.statLabel}>Enrolled</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{tag}</Text>
              <Text style={styles.statLabel}>Role</Text>
            </View>
          </View>
        </Animated.View>

        {/* Account section */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)}>
          <Text style={styles.sectionLabel}>ACCOUNT</Text>
          <GlassCard style={styles.card}>
            <SettingRow
              icon="📚"
              label="My Batches"
              sublabel={`${enrolledBatches.length} enrolled`}
              onPress={() => navigation.navigate('MyBatches')}
            />
            <Divider style={{ marginVertical: 0 }} />
            <SettingRow
              icon="🔄"
              label="Refresh Account"
              sublabel="Sync latest data"
              onPress={loadUserDetails}
            />
          </GlassCard>
        </Animated.View>

        {/* Community section */}
        <Animated.View entering={FadeInDown.delay(200).duration(500)}>
          <Text style={styles.sectionLabel}>COMMUNITY</Text>
          <GlassCard style={styles.card}>
            <SettingRow
              icon="📢"
              label="Telegram Channel"
              sublabel="Latest updates & announcements"
              onPress={() => Linking.openURL(serverInfo?.tg_channel || ENV.TG_CHANNEL)}
            />
          </GlassCard>
        </Animated.View>

        {/* App section */}
        <Animated.View entering={FadeInDown.delay(300).duration(500)}>
          <Text style={styles.sectionLabel}>APP</Text>
          <GlassCard style={styles.card}>
            <SettingRow
              icon="ℹ️"
              label="App Version"
              sublabel="1.0.0"
            />
            <Divider style={{ marginVertical: 0 }} />
            <SettingRow
              icon="🌐"
              label="Website"
              sublabel={ENV.BASE_URL.replace('https://','')}
              onPress={() => Linking.openURL('' + ENV.BASE_URL + '')}
            />
          </GlassCard>
        </Animated.View>

        {/* Danger zone */}
        <Animated.View entering={FadeInDown.delay(400).duration(500)}>
          <Text style={styles.sectionLabel}>ACCOUNT</Text>
          <GlassCard style={[styles.card, styles.dangerCard]}>
            <SettingRow
              icon="🚪"
              label="Logout"
              sublabel="Sign out of your account"
              onPress={handleLogout}
              danger
            />
          </GlassCard>
        </Animated.View>

        {/* Footer */}
        <Text style={styles.footer}>
          Made with ❤️ by CODEWITH-VIVEK{'\n'}
          <Text style={styles.footerMuted}>Powered by Physics Wallah</Text>
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingBottom: 100 },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    position: 'relative',
    overflow: 'hidden',
  },
  avatarContainer: { position: 'relative', marginBottom: Spacing.base },
  avatar: {
    width: 84, height: 84, borderRadius: 42,
    alignItems: 'center', justifyContent: 'center',
    ...Shadows.accent,
  },
  avatarText: { color: '#FFFFFF', fontSize: 36, fontWeight: Typography.bold },
  adminBadge: {
    position: 'absolute', bottom: -2, right: -8,
    backgroundColor: Colors.accent,
    borderRadius: Radius.sm, paddingHorizontal: 6, paddingVertical: 2,
    borderWidth: 2, borderColor: Colors.background,
  },
  adminBadgeText: { color: '#FFF', fontSize: 8, fontWeight: Typography.extrabold, letterSpacing: 0.5 },
  userName: {
    color: Colors.text, fontSize: Typography.xxl, fontWeight: Typography.bold,
    marginBottom: 4, letterSpacing: 0.2,
  },
  userPhone: { color: Colors.textSecondary, fontSize: Typography.sm, marginBottom: 2 },
  userEmail: { color: Colors.textMuted, fontSize: Typography.sm, marginBottom: Spacing.lg },
  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surfaceCard,
    borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.glassBorder,
    overflow: 'hidden',
  },
  statBox: { flex: 1, alignItems: 'center', paddingVertical: Spacing.base },
  statValue: { color: Colors.text, fontSize: Typography.lg, fontWeight: Typography.bold },
  statLabel: { color: Colors.textMuted, fontSize: Typography.xs, marginTop: 2, textTransform: 'capitalize' },
  statDivider: { width: 1, height: 40, backgroundColor: Colors.border },
  sectionLabel: {
    color: Colors.textMuted, fontSize: Typography.xs, fontWeight: Typography.bold,
    letterSpacing: 1.5, paddingHorizontal: Spacing.base, marginBottom: Spacing.sm,
    marginTop: Spacing.base,
  },
  card: { marginHorizontal: Spacing.base, marginBottom: 0, padding: 0, overflow: 'hidden' },
  dangerCard: { borderColor: `${Colors.error}30` },
  settingRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md + 2,
  },
  settingIcon: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  settingIconDanger: { backgroundColor: `${Colors.error}15` },
  settingIconText: { fontSize: 18 },
  settingLabel: { flex: 1 },
  settingLabelText: { color: Colors.text, fontSize: Typography.base, fontWeight: Typography.medium },
  settingSubLabel: { color: Colors.textMuted, fontSize: Typography.xs, marginTop: 1 },
  settingArrow: { color: Colors.textMuted, fontSize: Typography.xl },
  footer: {
    color: Colors.textMuted, fontSize: Typography.xs, textAlign: 'center',
    marginTop: Spacing.xxxl, lineHeight: 20,
    paddingHorizontal: Spacing.base,
  },
  footerMuted: { color: Colors.textMuted, opacity: 0.5 },
});

export default ProfileScreen;
