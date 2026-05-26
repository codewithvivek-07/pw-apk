import ENV from '@/config/env';
// src/screens/auth/LoginScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  StatusBar,
  Alert,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import * as SecureStore from 'expo-secure-store';
import { Colors, Typography, Spacing, Radius } from '@/theme';
import { PrimaryButton } from '@/components/common';
import { authLogin, authVerifyOtp, authResendOtp, getServerInfo } from '@/services/api';
import { useStore } from '@/store/useStore';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { setToken, setUser, setServerInfo: storeSetServerInfo } = useStore();

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [serverInfo, setServerInfo] = useState<any>(null);

  const otpInputRef = useRef<TextInput>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Animation
  const formOpacity = useSharedValue(1);
  const formX = useSharedValue(0);
  const formStyle = useAnimatedStyle(() => ({
    opacity: formOpacity.value,
    transform: [{ translateX: formX.value }],
  }));

  useEffect(() => {
    StatusBar.setBarStyle('light-content');
    StatusBar.setBackgroundColor(Colors.background);
    loadServerInfo();
  }, []);

  const loadServerInfo = async () => {
    try {
      const res = await getServerInfo();
      if (res.data) {
        setServerInfo(res.data);
        storeSetServerInfo(res.data);
      }
    } catch {}
  };

  const startResendTimer = () => {
    setResendTimer(30);
    setCanResend(false);
    timerRef.current && clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    if (step === 'otp') {
      startResendTimer();
      setTimeout(() => otpInputRef.current?.focus(), 300);
    }
    return () => { timerRef.current && clearInterval(timerRef.current); };
  }, [step]);

  const animateTransition = (direction: 1 | -1, callback: () => void) => {
    formOpacity.value = withTiming(0, { duration: 180 });
    formX.value = withTiming(direction * -40, { duration: 180 }, () => {
      callback();
      formX.value = direction * 40;
      formOpacity.value = withSpring(1, { damping: 15 });
      formX.value = withSpring(0, { damping: 15 });
    });
  };

  const handleRequestOtp = async () => {
    if (!/^[6-9][0-9]{9}$/.test(phone)) {
      setError('Enter a valid 10-digit mobile number');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await authLogin(phone);
      if (res.data?.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        animateTransition(1, () => setStep('otp'));
      } else {
        setError(res.data?.message || 'Failed to send OTP');
      }
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Network error. Try again.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length < 4) {
      setError('Enter the OTP sent to your number');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await authVerifyOtp(phone, otp);
      const data = res.data;
      if (data?.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        // Extract token from response or store from interceptor
        if (data.token) await SecureStore.setItemAsync('accessToken', data.token);
        if (data.user) {
          setUser(data.user);
          setToken(data.token || 'authenticated');
        }
        // Re-init from secure store
        const storedToken = await SecureStore.getItemAsync('accessToken');
        if (storedToken) {
          setToken(storedToken);
          navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
        } else {
          // Token may be in cookie — still proceed
          setToken('authenticated');
          navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
        }
      } else {
        setError(data?.message || 'Invalid OTP');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Verification failed');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async (smsType: number) => {
    setLoading(true);
    try {
      await authResendOtp(phone, smsType);
      startResendTimer();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Resend failed');
    } finally {
      setLoading(false);
    }
  };

  const isDirectLogin = serverInfo?.isDirectLoginOpen ?? false;
  const botUsername = serverInfo?.tg_bot || ENV.TG_BOT_USERNAME;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Top glow */}
      <LinearGradient
        colors={['rgba(255,49,49,0.07)', 'transparent']}
        style={styles.topGlow}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back button */}
          {step === 'otp' && (
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => animateTransition(-1, () => { setStep('phone'); setOtp(''); setError(''); })}
            >
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
          )}

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoMini}>
              <Text style={styles.logoLetter}>C</Text>
            </View>
            <Text style={styles.title}>
              {step === 'phone' ? 'Sign In' : 'Verify OTP'}
            </Text>
            <Text style={styles.subtitle}>
              {step === 'phone'
                ? 'Enter your mobile number to continue'
                : `OTP sent to +91-${phone}`}
            </Text>
          </View>

          {/* Form */}
          <Animated.View style={[styles.formCard, formStyle]}>
            {step === 'phone' ? (
              <View>
                <Text style={styles.inputLabel}>MOBILE NUMBER</Text>
                <View style={styles.phoneRow}>
                  <View style={styles.countryCode}>
                    <Text style={styles.codeText}>+91</Text>
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="10-digit number"
                    placeholderTextColor={Colors.textMuted}
                    keyboardType="number-pad"
                    maxLength={10}
                    value={phone}
                    onChangeText={(v) => { setPhone(v.replace(/\D/g, '')); setError(''); }}
                    autoFocus
                    returnKeyType="done"
                    onSubmitEditing={handleRequestOtp}
                    selectionColor={Colors.accent}
                  />
                </View>
              </View>
            ) : (
              <View>
                <Text style={styles.inputLabel}>ENTER OTP</Text>
                <TextInput
                  ref={otpInputRef}
                  style={[styles.input, styles.otpInput]}
                  placeholder="••••••"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={(v) => { setOtp(v.replace(/\D/g, '')); setError(''); }}
                  returnKeyType="done"
                  onSubmitEditing={handleVerifyOtp}
                  selectionColor={Colors.accent}
                />

                {/* Resend */}
                <View style={styles.resendRow}>
                  {canResend ? (
                    <View style={styles.resendBtns}>
                      <Text style={styles.resendLabel}>Didn't receive OTP?</Text>
                      <TouchableOpacity onPress={() => handleResend(0)} style={styles.resendBtn}>
                        <Text style={styles.resendBtnText}>Resend via SMS</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleResend(1)} style={styles.resendBtn}>
                        <Text style={styles.resendBtnText}>Send on WhatsApp</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <Text style={styles.timerText}>
                      Resend in <Text style={styles.timerAccent}>{resendTimer}s</Text>
                    </Text>
                  )}
                </View>
              </View>
            )}

            {/* Error */}
            {error ? (
              <View style={styles.errorBox}>
                <View style={styles.errorDot} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Submit */}
            <PrimaryButton
              title={step === 'phone' ? 'Send OTP' : 'Verify & Login'}
              onPress={step === 'phone' ? handleRequestOtp : handleVerifyOtp}
              loading={loading}
              disabled={loading}
              style={styles.submitBtn}
            />
          </Animated.View>

          {/* Bot auth notice */}
          {!isDirectLogin && step === 'phone' && (
            <View style={styles.botNotice}>
              <View style={styles.warningIcon}>
                <Text style={styles.warningIconText}>⚠</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.botTitle}>Authorization Required</Text>
                <Text style={styles.botDesc}>
                  Authorize with our Telegram bot before logging in.
                </Text>
                {botUsername ? (
                  <View style={styles.botRow}>
                    <Text style={styles.botLabel}>Bot:</Text>
                    <View style={styles.botTag}>
                      <Text style={styles.botTagText}>{botUsername}</Text>
                    </View>
                  </View>
                ) : null}
              </View>
            </View>
          )}

          <Text style={styles.footer}>Made with ❤️ by CODEWITH-VIVEK</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  topGlow: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 300,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xxxl,
  },
  backBtn: { marginBottom: Spacing.lg, alignSelf: 'flex-start' },
  backText: { color: Colors.textSecondary, fontSize: Typography.sm, fontWeight: Typography.medium },
  header: { alignItems: 'center', marginBottom: Spacing.xl + 4 },
  logoMini: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.base,
  },
  logoLetter: { color: '#fff', fontSize: 26, fontWeight: '800' },
  title: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.text,
    marginBottom: Spacing.sm,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  formCard: {
    backgroundColor: Colors.surfaceCard,
    borderRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  inputLabel: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    letterSpacing: 1.5,
    marginBottom: Spacing.sm,
  },
  phoneRow: {
    flexDirection: 'row',
    marginBottom: Spacing.base,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  countryCode: {
    paddingHorizontal: Spacing.base,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: Colors.border,
    backgroundColor: Colors.glass,
  },
  codeText: { color: Colors.text, fontWeight: Typography.semibold, fontSize: Typography.base },
  input: {
    flex: 1,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md + 2,
    color: Colors.text,
    fontSize: Typography.md,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.base,
  },
  otpInput: {
    textAlign: 'center',
    letterSpacing: 12,
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
  },
  resendRow: { marginBottom: Spacing.base },
  resendBtns: { gap: Spacing.sm },
  resendLabel: { color: Colors.textSecondary, fontSize: Typography.sm },
  resendBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: Radius.md,
    backgroundColor: Colors.accentDim,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: Colors.accentBorder,
  },
  resendBtnText: { color: Colors.accent, fontSize: Typography.sm, fontWeight: Typography.medium },
  timerText: { color: Colors.textSecondary, fontSize: Typography.sm },
  timerAccent: { color: Colors.accent, fontWeight: Typography.bold },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
    backgroundColor: 'rgba(255,49,49,0.08)',
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: `${Colors.error}30`,
  },
  errorDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.error },
  errorText: { color: Colors.error, fontSize: Typography.sm, flex: 1 },
  submitBtn: { marginTop: Spacing.sm },
  botNotice: {
    flexDirection: 'row',
    gap: Spacing.md,
    backgroundColor: 'rgba(255,179,0,0.06)',
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,179,0,0.2)',
    padding: Spacing.base,
    marginBottom: Spacing.xl,
  },
  warningIcon: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', paddingTop: 2 },
  warningIconText: { fontSize: 18 },
  botTitle: { color: Colors.warning, fontSize: Typography.sm, fontWeight: Typography.semibold, marginBottom: 4 },
  botDesc: { color: Colors.textSecondary, fontSize: Typography.xs, lineHeight: 18, marginBottom: 8 },
  botRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  botLabel: { color: Colors.textMuted, fontSize: Typography.xs },
  botTag: {
    backgroundColor: Colors.glass,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  botTagText: { color: Colors.accent, fontSize: Typography.xs, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  footer: { color: Colors.textMuted, fontSize: Typography.xs, textAlign: 'center' },
});

export default LoginScreen;
