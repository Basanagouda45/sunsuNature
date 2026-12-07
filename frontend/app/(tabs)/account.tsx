import { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  Platform,
  useWindowDimensions,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { colors, font, fontSize, radius, shadow, spacing } from "@/src/theme";
import { useAuth } from "@/src/context/AuthContext";
import { useToast } from "@/src/context/ToastContext";
import { Button } from "@/src/components/Button";
import Footer from "./footer";

const webNoOutline =
  Platform.OS === "web"
    ? ({ outlineWidth: 0, outlineStyle: "none" } as any)
    : {};

const MENU: {
  icon: any;
  label: string;
  subtitle: string;
  route: string;
  auth?: boolean;
}[] = [
  {
    icon: "package",
    label: "My Orders",
    subtitle: "Track, return & view past orders",
    route: "/orders",
    auth: true,
  },
  {
    icon: "heart",
    label: "Wishlist",
    subtitle: "Items saved for later",
    route: "/wishlist",
  },
  {
    icon: "map-pin",
    label: "Saved Addresses",
    subtitle: "Manage delivery locations",
    route: "/addresses",
    auth: true,
  },
  // {
  //   icon: "tag",
  //   label: "Coupons & Offers",
  //   subtitle: "Available promo codes & deals",
  //   route: "/coupons",
  // },
  {
    icon: "help-circle",
    label: "Help & Support",
    subtitle: "FAQs, shipping & customer care",
    route: "/support",
  },
  {
    icon: "file-text",
    label: "Legal & Policies",
    subtitle: "Terms, privacy & refund policy",
    route: "/support",
  },
  {
    icon: "shield",
    label: "Admin Portal",
    subtitle: "Store & catalog management",
    route: "/admin",
  },
];

const MAX_CONTENT_W = 960;

export default function Account() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const isDesktop = windowWidth >= 768;

  const { user, token, logout, updateProfile } = useAuth();
  const { show } = useToast();
  const editSheet = useRef<BottomSheet>(null);
  const [desktopEditOpen, setDesktopEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  const go = (item: (typeof MENU)[number]) => {
    if (item.auth && !token) {
      router.push({ pathname: "/auth", params: { redirect: item.route } });
      return;
    }
    router.push(item.route as any);
  };

  const openEditProfile = () => {
    setName(user?.name || "");
    setEmail(user?.email || "");
    if (isDesktop) {
      setDesktopEditOpen(true);
    } else {
      editSheet.current?.expand();
    }
  };

  const closeEditProfile = () => {
    if (isDesktop) {
      setDesktopEditOpen(false);
    } else {
      editSheet.current?.close();
    }
  };

  const saveProfile = async () => {
    if (!name.trim()) {
      show("Please enter your full name", "error");
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), email: email.trim() });
      show("Profile updated", "success");
      closeEditProfile();
    } catch {
      show("Could not update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    show("Logged out", "info");
  };

  const CustomBottomSheetScrollView = (props: any) => (
    <BottomSheetScrollView {...props} />
  );

  const renderEditForm = () => (
    <>
      <View style={styles.editHeader}>
        <View>
          <Text style={styles.sheetTitle}>Edit Profile</Text>
          <Text style={styles.sheetSub}>
            Update your personal details for orders & receipts
          </Text>
        </View>
        <Pressable
          onPress={closeEditProfile}
          style={styles.modalCloseBtn}
          hitSlop={8}
          testID="close-edit-profile"
        >
          <Feather name="x" size={18} color={colors.onSurface} />
        </Pressable>
      </View>

      {!!user?.phone && (
        <View style={styles.verifiedPhoneBox}>
          <Feather name="phone" size={14} color={colors.brand} />
          <Text style={styles.verifiedPhoneText}>+91 {user.phone}</Text>
          <View style={styles.verifiedBadge}>
            <Feather name="check" size={11} color={colors.brand} />
            <Text style={styles.verifiedBadgeText}>Verified</Text>
          </View>
        </View>
      )}

      <Text style={styles.inputLabel}>Full Name</Text>
      <TextInput
        style={[styles.input, webNoOutline]}
        value={name}
        onChangeText={setName}
        placeholder="Enter your full name"
        placeholderTextColor={colors.muted}
        testID="profile-name"
      />

      <Text style={styles.inputLabel}>Email Address</Text>
      <TextInput
        style={[styles.input, webNoOutline]}
        value={email}
        onChangeText={setEmail}
        placeholder="you@email.com"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        keyboardType="email-address"
        testID="profile-email"
      />

      {isDesktop ? (
        <View style={styles.modalActions}>
          <Pressable
            onPress={closeEditProfile}
            style={styles.cancelBtn}
            testID="profile-cancel"
          >
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </Pressable>
          <Button
            title="Save Changes"
            fullWidth={false}
            loading={saving}
            onPress={saveProfile}
            style={styles.saveBtnDesktop}
            testID="profile-save"
          />
        </View>
      ) : (
        <Button
          title="Save Changes"
          loading={saving}
          onPress={saveProfile}
          style={{ marginTop: spacing.lg }}
          testID="profile-save"
        />
      )}
    </>
  );

  return (
    <View style={styles.wrap}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.headerInner}>
          <Text style={styles.title}>Account</Text>
          {token && user && (
            <Text style={styles.headerMeta} numberOfLines={1}>
              {user.phone ? `+91 ${user.phone}` : user.email}
            </Text>
          )}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Profile / Login banner */}
          {token && user ? (
            <View style={[styles.profileCard, !isDesktop && styles.profileCardMobile]}>
              <View style={styles.profileTopRow}>
                <View style={styles.avatar}>
                  <Feather name="user" size={24} color={colors.brand} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.profileName}>
                    {user.name || "SUNSU Customer"}
                  </Text>
                  <Text style={styles.profilePhone}>
                    {user.phone ? `+91 ${user.phone}` : user.email}
                  </Text>
                </View>
                {isDesktop && (
                  <View style={styles.profileActions}>
                    <Pressable
                      style={styles.editBtn}
                      onPress={openEditProfile}
                      hitSlop={8}
                      testID="edit-profile"
                    >
                      <Feather name="edit-2" size={14} color={colors.brand} />
                      <Text style={styles.editBtnText}>Edit</Text>
                    </Pressable>
                    <Pressable
                      style={styles.logoutBtn}
                      onPress={handleLogout}
                      hitSlop={8}
                      testID="logout-button"
                    >
                      <Feather name="log-out" size={14} color={colors.error} />
                      <Text style={styles.logoutBtnText}>Logout</Text>
                    </Pressable>
                  </View>
                )}
              </View>

              {!isDesktop && (
                <View style={styles.profileActionsMobile}>
                  <Pressable
                    style={[styles.editBtn, { flex: 1, justifyContent: "center" }]}
                    onPress={openEditProfile}
                    hitSlop={8}
                    testID="edit-profile"
                  >
                    <Feather name="edit-2" size={14} color={colors.brand} />
                    <Text style={styles.editBtnText}>Edit</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.logoutBtn, { flex: 1, justifyContent: "center" }]}
                    onPress={handleLogout}
                    hitSlop={8}
                    testID="logout-button"
                  >
                    <Feather name="log-out" size={14} color={colors.error} />
                    <Text style={styles.logoutBtnText}>Logout</Text>
                  </Pressable>
                </View>
              )}
            </View>
          ) : (
            <View style={[styles.loginCard, isDesktop && styles.bannerDesktop]}>
              <View style={styles.loginCopy}>
                <Text style={styles.loginTitle}>Welcome to SUNSU</Text>
                <Text style={styles.loginSub}>
                  Log in to track orders, save addresses & unlock offers.
                </Text>
              </View>
              <Button
                title="Login / Sign Up"
                fullWidth={!isDesktop}
                onPress={() => router.push("/auth")}
                testID="account-login"
                style={isDesktop ? styles.loginBtnDesktop : { marginTop: spacing.md }}
              />
            </View>
          )}

          {/* Menu grid on desktop, stacked list on mobile */}
          <View style={[styles.menuGrid, isDesktop && styles.menuGridDesktop]}>
            {MENU.map((item) => (
              <Pressable
                key={item.label}
                style={[styles.menuTile, isDesktop && styles.menuTileDesktop]}
                onPress={() => go(item)}
                testID={`menu-${item.label}`}
              >
                <View style={styles.menuIcon}>
                  <Feather name={item.icon} size={18} color={colors.brand} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Text style={styles.menuSub} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                </View>
                <Feather name="chevron-right" size={18} color={colors.muted} />
              </Pressable>
            ))}
          </View>
        </View>

        <View
          style={[
            styles.brandFooter,
            {
              paddingHorizontal: isDesktop ? spacing.lg : spacing.xs,
              paddingBottom: isDesktop ? spacing.xl : Math.max(insets.bottom, 20),
            },
          ]}
        >
          <Footer />
        </View>
      </ScrollView>

      {/* Desktop Centered Dialog */}
      <Modal
        visible={isDesktop && desktopEditOpen}
        transparent
        animationType="fade"
        onRequestClose={closeEditProfile}
      >
        <Pressable style={styles.modalBackdrop} onPress={closeEditProfile}>
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            {renderEditForm()}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Mobile Bottom Sheet */}
      {!isDesktop && (
        <BottomSheet
          ref={editSheet}
          index={-1}
          snapPoints={[410]}
          enablePanDownToClose
          keyboardBehavior="interactive"
          backdropComponent={(p) => (
            <BottomSheetBackdrop
              {...p}
              disappearsOnIndex={-1}
              appearsOnIndex={0}
            />
          )}
          handleIndicatorStyle={{ backgroundColor: colors.borderStrong }}
          backgroundStyle={{ backgroundColor: "#FFFFFF" }}
        >
          <KeyboardAwareScrollView
            ScrollViewComponent={CustomBottomSheetScrollView}
            contentContainerStyle={styles.sheet}
            keyboardShouldPersistTaps="handled"
            bottomOffset={24}
          >
            {renderEditForm()}
          </KeyboardAwareScrollView>
        </BottomSheet>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: "#F3F4F6" },
  header: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  headerInner: {
    width: "100%",
    maxWidth: MAX_CONTENT_W,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  title: {
    fontFamily: font.extrabold,
    fontSize: fontSize["2xl"],
    color: colors.onSurface,
  },
  headerMeta: {
    fontFamily: font.medium,
    fontSize: fontSize.sm,
    color: colors.muted,
  },
  scrollContent: {
    paddingTop: spacing.lg,
  },
  container: {
    width: "100%",
    maxWidth: MAX_CONTENT_W,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
  },
  bannerDesktop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.lg,
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadow.soft,
  },
  profileCardMobile: {
    gap: spacing.md,
  },
  profileTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  profileActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  profileActionsMobile: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.divider,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.brandSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  profileName: {
    fontFamily: font.bold,
    fontSize: fontSize.lg,
    color: colors.onSurface,
  },
  profilePhone: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.muted,
    marginTop: 2,
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.md,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.brandSoft,
  },
  editBtnText: {
    fontFamily: font.semibold,
    fontSize: fontSize.sm,
    color: colors.brand,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.md,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  logoutBtnText: {
    fontFamily: font.semibold,
    fontSize: fontSize.sm,
    color: colors.error,
  },
  loginCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadow.soft,
  },
  loginCopy: {
    flex: 1,
  },
  loginTitle: {
    fontFamily: font.bold,
    fontSize: fontSize.xl,
    color: colors.onSurface,
  },
  loginSub: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.muted,
    marginTop: 4,
    lineHeight: 20,
  },
  loginBtnDesktop: {
    paddingHorizontal: spacing.xl,
    alignSelf: "center",
  },
  menuGrid: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  menuGridDesktop: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  menuTile: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: "#FFFFFF",
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  menuTileDesktop: {
    flexBasis: "48%",
    flexGrow: 1,
    maxWidth: "50%",
    padding: spacing.md + 2,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.brandSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    fontFamily: font.semibold,
    fontSize: fontSize.base,
    color: colors.onSurface,
  },
  menuSub: {
    fontFamily: font.regular,
    fontSize: fontSize.xs,
    color: colors.muted,
    marginTop: 2,
  },
  brandFooter: {
    marginTop: spacing.xxl,
  },

  /* Desktop Edit Modal */
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.48)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.lg,
  },
  modalCard: {
    width: "100%",
    maxWidth: 460,
    backgroundColor: "#FFFFFF",
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    ...shadow.float,
  },

  /* Shared Edit Profile Form */
  sheet: { padding: spacing.lg },
  editHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  sheetTitle: {
    fontFamily: font.extrabold,
    fontSize: fontSize.xl,
    color: colors.onSurface,
  },
  sheetSub: {
    fontFamily: font.regular,
    fontSize: fontSize.xs,
    color: colors.muted,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  verifiedPhoneBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: "#F8F9FA",
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.xs,
  },
  verifiedPhoneText: {
    flex: 1,
    fontFamily: font.semibold,
    fontSize: fontSize.sm,
    color: colors.onSurface,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.brandSoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  verifiedBadgeText: {
    fontFamily: font.bold,
    fontSize: 11,
    color: colors.brand,
  },
  inputLabel: {
    fontFamily: font.semibold,
    fontSize: fontSize.sm,
    color: colors.onSurfaceMuted,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 46,
    fontFamily: font.medium,
    fontSize: fontSize.base,
    color: colors.onSurface,
  },
  modalActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: spacing.sm,
    marginTop: spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  cancelBtn: {
    paddingHorizontal: spacing.lg,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtnText: {
    fontFamily: font.semibold,
    fontSize: fontSize.sm,
    color: colors.onSurfaceMuted,
  },
  saveBtnDesktop: {
    paddingHorizontal: spacing.xl,
  },
});