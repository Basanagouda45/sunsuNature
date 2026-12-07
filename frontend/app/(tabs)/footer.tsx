import { SunLogo } from "@/src/components/SunLogo";
import { font, spacing } from "@/src/theme";
import { Feather, FontAwesome } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

const SHOP_LINKS = [
  "Digest Mix",
  "Tropical Pineapple Bliss",
  "Nannari Khus",
  "Mango Energy",
  "Berry Wellness",
  "Natural Choco",
];

const KNOW_MORE_LINKS = [
  "About Sunsu",
  "Contact",
  "FAQ",
  "Shipping",
  "Returns",
  "Privacy Policy",
  "Terms",
  "Refund Policy",
];

const INSTAGRAM_URL =
  "https://www.instagram.com/sunsu_powders?evlk=aWc0anR2bWVqN2tp";

// Replace with your 10-digit WhatsApp number after 91 (no '+' or spaces)
const WHATSAPP_NUMBER = "91XXXXXXXXXX";
const WHATSAPP_MESSAGE = "Hi SUNSU! I'd like to know more about your products.";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  WHATSAPP_MESSAGE
)}`;

const PALETTE = {
  bg: "#1B4332",
  accent: "#FFD166",
  textPrimary: "#FFFFFF",
  textMuted: "rgba(255, 255, 255, 0.88)",
  border: "rgba(255, 255, 255, 0.35)",
};

export default function Footer() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 820;

  const openExternalUrl = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch (err) {
      console.warn("Unable to open URL:", url, err);
    }
  };

  // Mobile-only layout
  if (!isWide) {
    return (
      <View style={styles.outerWrapper}>
        <View style={styles.mobileContainer}>
          {/* Centered Brand & Mission */}
          <View style={styles.mobileBrandCol}>
            <View style={styles.mobileLogoBadge}>
              <SunLogo size={30} />
            </View>
            <Text style={styles.mobileTagline}>
              Nature, Dehydrated. Goodness, Preserved.
            </Text>
            <Text style={styles.mobileDescription}>
              At SUNSU, we craft clean-label dehydrated fruit and botanical mixes
              with zero refined sugar or preservatives—pure nutrition and real
              energy for everyday life.
            </Text>
          </View>

          {/* 2-Column Side-by-Side Grid */}
          <View style={styles.mobileLinksGrid}>
            {/* Left Column: Shop */}
            <View style={styles.mobileGridCol}>
              <Text style={styles.mobileColHeading}>Shop</Text>
              <View style={styles.mobileLinkList}>
                {SHOP_LINKS.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => router.push("/")}
                    style={({ pressed }) => pressed && styles.pressed}
                  >
                    <Text style={styles.mobileLinkText}>{item}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Right Column: Know More */}
            <View style={styles.mobileGridCol}>
              <Text style={styles.mobileColHeading}>Know More</Text>
              <View style={styles.mobileLinkList}>
                {KNOW_MORE_LINKS.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => router.push("/support")}
                    style={({ pressed }) => pressed && styles.pressed}
                  >
                    <Text style={styles.mobileLinkText}>{item}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Full-Width Row Below: SUNSU Social Icons */}
            <View style={styles.mobileSocialCol}>
              <Text style={styles.mobileColHeading}>SUNSU</Text>
              <View style={styles.mobileSocialRow}>
                <Pressable
                  onPress={() => openExternalUrl(INSTAGRAM_URL)}
                  accessibilityLabel="Follow SUNSU on Instagram"
                  style={({ pressed }) => [
                    styles.mobileIconCircle,
                    pressed && styles.pressed,
                  ]}
                >
                  <Feather
                    name="instagram"
                    size={17}
                    color={PALETTE.textPrimary}
                  />
                </Pressable>

                <Pressable
                  onPress={() => openExternalUrl(WHATSAPP_URL)}
                  accessibilityLabel="Chat with SUNSU on WhatsApp"
                  style={({ pressed }) => [
                    styles.mobileIconCircle,
                    pressed && styles.pressed,
                  ]}
                >
                  <FontAwesome
                    name="whatsapp"
                    size={18}
                    color={PALETTE.textPrimary}
                  />
                </Pressable>
              </View>
            </View>
          </View>

          {/* Bottom Divider & Copyright */}
          <View style={styles.mobileBottomDivider} />
          <Text style={styles.mobileCopyright}>© 2026 SUNSU • Made in India</Text>
        </View>
      </View>
    );
  }

  // Exact original Web layout (untouched)
  return (
    <View style={styles.outerWrapper}>
      <View style={[styles.container, isWide && styles.containerWide]}>
        <View style={[styles.columnsRow, isWide && styles.columnsRowWide]}>
          {/* Column 1: Brand & Mission */}
          <View style={[styles.brandCol, isWide && styles.brandColWide]}>
            <View style={styles.logoBadge}>
              <SunLogo size={32} />
            </View>
            <Text style={styles.tagline}>
              Nature, Dehydrated. Goodness, Preserved.
            </Text>
            <Text style={styles.description}>
              At SUNSU, we craft clean-label dehydrated fruit and botanical mixes
              with zero refined sugar or preservatives—pure nutrition and real
              energy for everyday life.
            </Text>
          </View>

          {/* Column 2: Shop */}
          <View style={styles.linkCol}>
            <Text style={styles.colHeading}>Shop</Text>
            {SHOP_LINKS.map((item) => (
              <Pressable
                key={item}
                onPress={() => router.push("/")}
                style={({ pressed }) => pressed && styles.pressed}
              >
                <Text style={styles.linkText}>{item}</Text>
              </Pressable>
            ))}
          </View>

          {/* Column 3: Know More */}
          <View style={styles.linkCol}>
            <Text style={styles.colHeading}>Know More</Text>
            {KNOW_MORE_LINKS.map((item) => (
              <Pressable
                key={item}
                onPress={() => router.push("/support")}
                style={({ pressed }) => pressed && styles.pressed}
              >
                <Text style={styles.linkText}>{item}</Text>
              </Pressable>
            ))}
          </View>

          {/* Column 4: Social & WhatsApp */}
          <View style={styles.linkCol}>
            <Text style={styles.colHeading}>SUNSU</Text>
            <View style={styles.socialRow}>
              <Pressable
                onPress={() => openExternalUrl(INSTAGRAM_URL)}
                accessibilityLabel="Follow SUNSU on Instagram"
                style={({ pressed }) => [
                  styles.iconCircle,
                  pressed && styles.pressed,
                ]}
              >
                <Feather
                  name="instagram"
                  size={20}
                  color={PALETTE.textPrimary}
                />
              </Pressable>

              <Pressable
                onPress={() => openExternalUrl(WHATSAPP_URL)}
                accessibilityLabel="Chat with SUNSU on WhatsApp"
                style={({ pressed }) => [
                  styles.iconCircle,
                  pressed && styles.pressed,
                ]}
              >
                <FontAwesome
                  name="whatsapp"
                  size={21}
                  color={PALETTE.textPrimary}
                />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Bottom Divider & Copyright */}
        <View style={styles.bottomDivider} />
        <Text style={styles.copyright}>© 2026 SUNSU • Made in India</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrapper: {
    marginTop: spacing.xxl,
    paddingHorizontal: spacing.sm,
  },

  /* --- Original Web Styles (Untouched) --- */
  container: {
    backgroundColor: PALETTE.bg,
    borderRadius: 16,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  containerWide: {
    paddingTop: 52,
    paddingHorizontal: 52,
  },
  columnsRow: {
    flexDirection: "column",
    gap: spacing.xl,
  },
  columnsRowWide: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.xxl,
  },
  brandCol: {
    gap: 12,
  },
  brandColWide: {
    flex: 1.7,
    paddingRight: spacing.lg,
  },
  logoBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  tagline: {
    fontFamily: font.medium,
    fontSize: 15,
    lineHeight: 22,
    color: PALETTE.accent,
    marginTop: 4,
  },
  description: {
    fontFamily: font.regular,
    fontSize: 15,
    lineHeight: 24,
    color: PALETTE.textMuted,
  },
  linkCol: {
    flex: 1,
    gap: 14,
  },
  colHeading: {
    fontFamily: font.bold ?? font.medium,
    fontSize: 19,
    lineHeight: 26,
    color: PALETTE.textPrimary,
    marginBottom: 4,
  },
  linkText: {
    fontFamily: font.regular,
    fontSize: 15,
    lineHeight: 22,
    color: PALETTE.textMuted,
  },
  bottomDivider: {
    height: 1,
    backgroundColor: PALETTE.border,
    marginTop: 40,
    marginBottom: 18,
  },
  copyright: {
    fontFamily: font.regular,
    fontSize: 14,
    lineHeight: 20,
    color: PALETTE.textMuted,
    textAlign: "center",
  },

  /* --- Shared Interactive Styles --- */
  socialRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: PALETTE.border,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.7,
  },

  /* --- Dedicated Mobile Styles --- */
  mobileContainer: {
    backgroundColor: PALETTE.bg,
   borderRadius: 16,
    paddingTop: 28,
    paddingBottom: 22,
    paddingHorizontal: 20,
  },
  mobileBrandCol: {
    width: "100%",
    alignItems: "center",
    gap: 10,
    marginBottom: 28,
  },
  mobileLogoBadge: {
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  mobileTagline: {
    fontFamily: font.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PALETTE.accent,
    textAlign: "center",
    marginTop: 2,
  },
  mobileDescription: {
    fontFamily: font.regular,
    fontSize: 14.5,
    lineHeight: 22,
    color: PALETTE.textMuted,
    textAlign: "center",
  },
  mobileLinksGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 26,
    columnGap: 14,
  },
  mobileGridCol: {
    width: "47%",
  },
  mobileSocialCol: {
    width: "100%",
    marginTop: 4,
  },
  mobileSocialRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  mobileIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: PALETTE.border,
    alignItems: "center",
    justifyContent: "center",
  },
  mobileColHeading: {
    fontFamily: font.bold ?? font.medium,
    fontSize: 17,
    lineHeight: 24,
    color: PALETTE.textPrimary,
    marginBottom: 12,
  },
  mobileLinkList: {
    gap: 12,
  },
  mobileLinkText: {
    fontFamily: font.regular,
    fontSize: 14.5,
    lineHeight: 21,
    color: PALETTE.textMuted,
  },
  mobileBottomDivider: {
    height: 1,
    backgroundColor: PALETTE.border,
    marginTop: 32,
    marginBottom: 16,
  },
  mobileCopyright: {
    fontFamily: font.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: PALETTE.textMuted,
    textAlign: "center",
  },
});