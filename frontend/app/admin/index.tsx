import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, font, fontSize, radius, shadow, spacing } from '@/src/theme';
import { useAdmin } from '@/src/context/AdminContext';
import { AdminApiError } from '@/src/api/admin';
import { Button } from '@/src/components/Button';
import { useToast } from '@/src/context/ToastContext';

const webNoOutline =
  Platform.OS === 'web'
    ? ({ outlineWidth: 0, outlineStyle: 'none' } as any)
    : {};

const ADMIN_MODULES = [
  { icon: 'shopping-bag', text: 'Order fulfillment, status updates & refunds' },
  { icon: 'package', text: 'Catalog inventory, pricing & stock availability' },
  { icon: 'tag', text: 'Promo codes, discounts & store settings' },
];

export default function AdminLogin() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const isDesktop = windowWidth >= 820;

  const { token, ready, login } = useAdmin();
  const { show } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (ready && token) router.replace('/admin/dashboard');
  }, [ready, token, router]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/account');
    }
  };

  const submit = async () => {
    if (!email.trim() || !password) {
      show('Enter email and password', 'error');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.replace('/admin/dashboard');
    } catch (e) {
      show(e instanceof AdminApiError ? e.message : 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const renderFormFields = () => (
    <>
      <View style={styles.formTopRow}>
        <View style={styles.miniBadge}>
          <Feather name="lock" size={12} color={colors.brand} />
          <Text style={styles.miniBadgeText}>STAFF ACCESS</Text>
        </View>
        <Pressable
          onPress={handleBack}
          style={styles.iconBtn}
          hitSlop={8}
          testID="admin-back"
        >
          <Feather name="arrow-left" size={16} color={colors.onSurface} />
        </Pressable>
      </View>

      <Text style={styles.title}>SUNSU Admin</Text>
      <Text style={styles.sub}>Sign in to manage orders, products & coupons</Text>

      <Text style={styles.label}>Work Email</Text>
      <View style={styles.inputWrap}>
        <Feather name="mail" size={16} color={colors.muted} />
        <TextInput
          style={[styles.inputField, webNoOutline]}
          value={email}
          onChangeText={setEmail}
          placeholder="admin@sunsu.in"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          keyboardType="email-address"
          onSubmitEditing={submit}
          testID="admin-email"
        />
      </View>

      <Text style={styles.label}>Password</Text>
      <View style={styles.inputWrap}>
        <Feather name="key" size={16} color={colors.muted} />
        <TextInput
          style={[styles.inputField, webNoOutline]}
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          placeholderTextColor={colors.muted}
          secureTextEntry={!showPassword}
          onSubmitEditing={submit}
          testID="admin-password"
        />
        <Pressable
          onPress={() => setShowPassword((v) => !v)}
          hitSlop={8}
          testID="toggle-admin-password"
        >
          <Feather
            name={showPassword ? 'eye-off' : 'eye'}
            size={17}
            color={colors.muted}
          />
        </Pressable>
      </View>

      <Button
        title="Sign In to Console"
        onPress={submit}
        loading={loading}
        fullWidth
        style={{ marginTop: spacing.xl }}
        testID="admin-login-submit"
      />

      <View style={styles.securityFooter}>
        <Feather name="shield" size={13} color={colors.muted} />
        <Text style={styles.securityText}>
          Restricted to authorized SUNSU store operations team.
        </Text>
      </View>
    </>
  );

  return (
    <KeyboardAwareScrollView
      style={styles.wrap}
      contentContainerStyle={[
        styles.scrollContent,
        {
          justifyContent: 'center',
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.xl,
        },
      ]}
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
    >
      {isDesktop ? (
        <View style={styles.desktopCenter}>
          <View style={styles.splitCard}>
            {/* Left Operations Panel */}
            <View style={styles.opsPanel}>
              <View style={styles.opsLogo}>
                <Feather name="shield" size={26} color="#FFFFFF" />
              </View>
              <Text style={styles.opsTitle}>Operations & Catalog Control Center</Text>
              <Text style={styles.opsDesc}>
                Monitor live customer orders, update inventory, and run promotional campaigns in one place.
              </Text>

              <View style={styles.moduleList}>
                {ADMIN_MODULES.map((m) => (
                  <View key={m.text} style={styles.moduleRow}>
                    <View style={styles.moduleIcon}>
                      <Feather name={m.icon as any} size={15} color="#FFFFFF" />
                    </View>
                    <Text style={styles.moduleText}>{m.text}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Right Login Form Panel */}
            <View style={styles.formPanel}>{renderFormFields()}</View>
          </View>
        </View>
      ) : (
        <View style={styles.mobileCard}>{renderFormFields()}</View>
      )}
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#F3F4F6' },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
  },

  /* Shared Controls */
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  miniBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.brandSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  miniBadgeText: {
    fontFamily: font.bold,
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors.brand,
  },
  title: {
    fontFamily: font.extrabold,
    fontSize: fontSize['2xl'],
    color: colors.onSurface,
    marginTop: spacing.xs,
  },
  sub: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.muted,
    marginTop: 4,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  label: {
    fontFamily: font.semibold,
    fontSize: fontSize.sm,
    color: colors.onSurfaceMuted,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 48,
  },
  inputField: {
    flex: 1,
    height: '100%',
    fontFamily: font.medium,
    fontSize: fontSize.base,
    color: colors.onSurface,
  },
  securityFooter: {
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

  /* Desktop Split Card */
  desktopCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  opsPanel: {
    width: '44%',
    backgroundColor: colors.brand,
    padding: spacing.xl,
    justifyContent: 'space-between',
  },
  opsLogo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  opsTitle: {
    fontFamily: font.extrabold,
    fontSize: fontSize['2xl'],
    color: '#FFFFFF',
    lineHeight: 30,
    marginTop: spacing.lg,
  },
  opsDesc: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: 'rgba(255, 255, 255, 0.85)',
    lineHeight: 20,
    marginTop: spacing.sm,
  },
  moduleList: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  moduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  moduleIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moduleText: {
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

  /* Mobile Card Matching Web Form Panel */
  mobileCard: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    ...shadow.soft,
  },
});