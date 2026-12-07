import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, font, fontSize, radius, shadow, spacing } from '@/src/theme';
import { useAuth } from '@/src/context/AuthContext';
import { useToast } from '@/src/context/ToastContext';
import { ApiError } from '@/src/api/client';
import { Button } from '@/src/components/Button';
import { SunLogo } from '@/src/components/SunLogo';

const webNoOutline =
  Platform.OS === 'web'
    ? ({ outlineWidth: 0, outlineStyle: 'none' } as any)
    : {};

const PERKS = [
  { icon: 'package', text: 'Real-time order tracking & quick reorders' },
  { icon: 'map-pin', text: 'Saved delivery addresses for faster checkout' },
  { icon: 'tag', text: 'Member-exclusive offers & promo codes' },
];

const getErrorMessage = (e: unknown, fallback: string) => {
  if (e instanceof ApiError) return e.message;
  if (e instanceof Error && e.message) return e.message;
  return fallback;
};

export default function Auth() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ redirect?: string }>();
  const { width: windowWidth } = useWindowDimensions();
  const isDesktop = windowWidth >= 820;

  const { sendOtp, verifyOtp } = useAuth();
  const { show } = useToast();

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [reqId, setReqId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  const otpRef = useRef<TextInput>(null);

  useEffect(() => {
    if (timer <= 0) return;
    const t = setInterval(() => setTimer((v) => v - 1), 1000);
    return () => clearInterval(t);
  }, [timer]);

  const resetToPhone = () => {
    setStep('phone');
    setOtp('');
    setReqId(null);
    setTimer(0);
  };

  const onSend = async () => {
    if (phone.length !== 10) {
      show('Enter a valid 10-digit mobile number', 'error');
      return;
    }
    setLoading(true);
    try {
      const res: any = await sendOtp(phone);
      if (!res?.req_id) {
        show('OTP request failed. Please try again.', 'error');
        return;
      }
      setReqId(String(res.req_id));
      setOtp('');
      setStep('otp');
      setTimer(30);
      setTimeout(() => otpRef.current?.focus(), 300);
      show(res?.message || 'OTP sent successfully', 'success');
    } catch (e) {
      show(getErrorMessage(e, 'Could not send OTP'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const onVerify = async () => {
    if (otp.length < 4 || otp.length > 6) {
      show('Enter the valid OTP sent to your mobile', 'error');
      return;
    }
    if (!reqId) {
      show('OTP session expired. Please resend OTP.', 'error');
      return;
    }
    setLoading(true);
    try {
      await (verifyOtp as any)(phone, otp, reqId);
      show('Logged in successfully', 'success');
      const target = params.redirect ? String(params.redirect) : '/(tabs)';
      try {
        // @ts-ignore - dismiss any presented modal so navigation is reliable on native
        if (router.canDismiss?.()) router.dismissAll();
      } catch {}
      router.replace(target as any);
    } catch (e) {
      show(getErrorMessage(e, 'Invalid or expired OTP'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (timer > 0 || loading) return;
    await onSend();
  };

  const renderCloseButton = () => (
    <Pressable
      onPress={() => router.back()}
      style={styles.closeBtn}
      hitSlop={10}
      testID="auth-close"
    >
      <Feather name="x" size={18} color={colors.onSurface} />
    </Pressable>
  );

  const renderFormFields = (includeHeaderClose: boolean) => (
    <>
      <View style={styles.formHeaderRow}>
        <SunLogo size={24} />
        {includeHeaderClose && renderCloseButton()}
      </View>

      <Text style={styles.heading}>
        {step === 'phone' ? 'Login or Sign up' : 'Verify your number'}
      </Text>
      <Text style={styles.sub}>
        {step === 'phone'
          ? 'Enter your mobile number to get a one-time password.'
          : `Enter the OTP sent to +91 ${phone}`}
      </Text>

      {step === 'phone' ? (
        <View style={styles.phoneRow}>
          <View style={styles.prefix}>
            <Text style={styles.prefixText}>+91</Text>
          </View>
          <TextInput
            style={[styles.phoneInput, webNoOutline]}
            placeholder="10-digit mobile number"
            placeholderTextColor={colors.muted}
            keyboardType="number-pad"
            maxLength={10}
            value={phone}
            onChangeText={(t) => setPhone(t.replace(/[^0-9]/g, ''))}
            onSubmitEditing={onSend}
            autoFocus
            testID="phone-input"
          />
        </View>
      ) : (
        <>
          <TextInput
            ref={otpRef}
            style={[styles.otpInput, webNoOutline]}
            placeholder="Enter OTP"
            placeholderTextColor={colors.border}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            maxLength={6}
            value={otp}
            onChangeText={(t) => setOtp(t.replace(/[^0-9]/g, ''))}
            onSubmitEditing={onVerify}
            testID="otp-input"
          />
          <View style={styles.otpMetaRow}>
            <Pressable onPress={resend} disabled={timer > 0 || loading} testID="resend-otp">
              <Text style={[styles.resend, (timer > 0 || loading) && { color: colors.muted }]}>
                {timer > 0 ? `Resend OTP in ${timer}s` : 'Resend OTP'}
              </Text>
            </Pressable>
            <Pressable onPress={resetToPhone} style={styles.changeNumber}>
              <Text style={styles.changeNumberText}>Change number</Text>
            </Pressable>
          </View>
        </>
      )}

      {isDesktop && (
        <View style={styles.desktopSubmitWrap}>
          <Button
            title={step === 'phone' ? 'Send OTP' : 'Verify & Continue'}
            onPress={step === 'phone' ? onSend : onVerify}
            loading={loading}
            fullWidth
            testID="auth-submit"
          />
        </View>
      )}

      <View style={styles.securityNote}>
        <Feather name="shield" size={13} color={colors.muted} />
        <Text style={styles.securityText}>
          By continuing, you agree to SUNSU’s Terms & Privacy Policy.
        </Text>
      </View>

      {!isDesktop && (
        <View style={styles.mobilePerksCard}>
          {PERKS.map((p, idx) => (
            <View
              key={p.text}
              style={[
                styles.mobilePerkRow,
                idx < PERKS.length - 1 && styles.mobilePerkBorder,
              ]}
            >
              <View style={styles.mobilePerkIcon}>
                <Feather name={p.icon as any} size={14} color={colors.brand} />
              </View>
              <Text style={styles.mobilePerkText}>{p.text}</Text>
            </View>
          ))}
        </View>
      )}
    </>
  );

  return (
    <View style={styles.wrap}>
      <KeyboardAwareScrollView
        contentContainerStyle={[
          styles.scrollContent,
          isDesktop && styles.scrollContentDesktop,
        ]}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
      >
        {isDesktop ? (
          <View style={[styles.desktopCenter, { paddingTop: insets.top + spacing.xl }]}>
            <View style={styles.splitCard}>
              {/* Left Brand Panel */}
              <View style={styles.brandPanel}>
                <View style={styles.brandBadge}>
                  <Feather name="sun" size={14} color="#FFFFFF" />
                  <Text style={styles.brandBadgeText}>SUNSU MEMBER</Text>
                </View>
                <Text style={styles.brandTitle}>
                  Pure nutrition & real energy, made simple.
                </Text>
                <Text style={styles.brandDesc}>
                  Clean-label dehydrated fruit and botanical mixes crafted with zero refined sugar.
                </Text>

                <View style={styles.perksList}>
                  {PERKS.map((p) => (
                    <View key={p.text} style={styles.perkRow}>
                      <View style={styles.perkIcon}>
                        <Feather name={p.icon as any} size={15} color="#FFFFFF" />
                      </View>
                      <Text style={styles.perkText}>{p.text}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Right Form Panel */}
              <View style={styles.formPanel}>{renderFormFields(true)}</View>
            </View>
          </View>
        ) : (
          <>
            <View style={[styles.top, { paddingTop: insets.top + spacing.md }]}>
              {renderCloseButton()}
            </View>
            <View style={styles.content}>{renderFormFields(false)}</View>
          </>
        )}
      </KeyboardAwareScrollView>

      {!isDesktop && (
        <KeyboardStickyView>
          <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
            <Button
              title={step === 'phone' ? 'Send OTP' : 'Verify & Continue'}
              onPress={step === 'phone' ? onSend : onVerify}
              loading={loading}
              testID="auth-submit-mobile"
            />
            {step === 'otp' && (
              <Pressable onPress={resetToPhone} style={styles.changeNumber}>
                <Text style={styles.changeNumberText}>Change mobile number</Text>
              </Pressable>
            )}
          </View>
        </KeyboardStickyView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#F3F4F6' },
  scrollContent: { flexGrow: 1 },
  scrollContentDesktop: { paddingBottom: spacing.xxl },

  /* Mobile */
  top: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  mobilePerksCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.xl,
    overflow: 'hidden',
  },
  mobilePerkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  mobilePerkBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  mobilePerkIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobilePerkText: {
    flex: 1,
    fontFamily: font.medium,
    fontSize: fontSize.xs,
    color: colors.onSurfaceMuted,
  },

  /* Desktop Split Card */
  desktopCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  splitCard: {
    width: '100%',
    maxWidth: 840,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow.soft,
  },
  brandPanel: {
    width: '44%',
    backgroundColor: colors.brand,
    padding: spacing.xl,
    justifyContent: 'space-between',
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  brandBadgeText: {
    fontFamily: font.bold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: '#FFFFFF',
  },
  brandTitle: {
    fontFamily: font.extrabold,
    fontSize: fontSize['2xl'],
    color: '#FFFFFF',
    lineHeight: 30,
    marginTop: spacing.lg,
  },
  brandDesc: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: 'rgba(255, 255, 255, 0.85)',
    lineHeight: 20,
    marginTop: spacing.sm,
  },
  perksList: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  perkIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  perkText: {
    flex: 1,
    fontFamily: font.medium,
    fontSize: fontSize.xs,
    color: '#FFFFFF',
    lineHeight: 17,
  },

  formPanel: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: 'center',
  },
  formHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  heading: {
    fontFamily: font.extrabold,
    fontSize: fontSize['2xl'],
    color: colors.onSurface,
    marginTop: spacing.md,
  },
  sub: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.muted,
    marginTop: 4,
    lineHeight: 20,
  },
  phoneRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  prefix: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  prefixText: { fontFamily: font.bold, fontSize: fontSize.base, color: colors.onSurface },
  phoneInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 48,
    fontFamily: font.semibold,
    fontSize: fontSize.base,
    color: colors.onSurface,
  },
  otpInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 54,
    fontFamily: font.bold,
    fontSize: 22,
    letterSpacing: 8,
    textAlign: 'center',
    color: colors.onSurface,
    marginTop: spacing.lg,
  },
  otpMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  resend: { fontFamily: font.semibold, fontSize: fontSize.sm, color: colors.brand },
  changeNumber: { paddingVertical: spacing.xs },
  changeNumberText: { fontFamily: font.semibold, fontSize: fontSize.sm, color: colors.onSurfaceMuted },
  desktopSubmitWrap: { marginTop: spacing.lg },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
  },
  securityText: {
    flex: 1,
    fontFamily: font.regular,
    fontSize: fontSize.xs,
    color: colors.muted,
    lineHeight: 16,
  },
  footer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.xs,
  },
});