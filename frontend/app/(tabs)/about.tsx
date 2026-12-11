import { font, spacing } from "@/src/theme";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

export default function AboutUsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 860;

  return (
    <View
      style={[
        styles.outerContainer,
        isWide && { paddingHorizontal: spacing.xl },
      ]}
    >
      <View
        style={[
          styles.card,
          !isWide && styles.cardMobile,
          isWide && styles.cardWide,
        ]}
      >
        {/* Main Content Splitting */}
        <View style={[styles.mainContainer, isWide && styles.mainContainerWide]}>
          {/* Left / Top Text Block */}
          <View
            style={[
              styles.textBlock,
              !isWide && styles.textBlockMobile,
              isWide && styles.textBlockWide,
            ]}
          >
            <Text style={[styles.pageTitle, !isWide && styles.pageTitleMobile]}>
              About SUNSU
            </Text>

            <View
              style={[styles.storyContent, !isWide && styles.storyContentMobile]}
            >
              <Text
                style={[styles.paragraph, !isWide && styles.paragraphMobile]}
              >
                Sunsu was born in a bustling home kitchen, inspired by a
                grandmother’s gentle dream to preserve summer&apos;s perfect,
                vibrant sweetness for those we love—all year round.
              </Text>

              <Text
                style={[styles.paragraph, !isWide && styles.paragraphMobile]}
              >
                We believe great taste and mindful health should never ask for
                compromise. By gently and slowly dehydrating fresh, ripe fruits
                and botanicals without heat-stripping, we lock in their natural
                character, essential nutrients, and deep wellness benefits—with
                absolutely zero refined sugars, artificial binders, or
                preservatives.
              </Text>

              <Text
                style={[styles.paragraph, !isWide && styles.paragraphMobile]}
              >
                What began as simple, cherished kitchen mixes has grown into a
                journey to help everyone rediscover raw natural vitality. We do
                the slow work of dehydrating so you can easily nourish your
                everyday with the purest natural goodness.
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    width: "100%",
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    paddingHorizontal:spacing.md
  },

  card: {
    width: "100%",
    backgroundColor: "#FFFDFD",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(212, 160, 36, 0.28)",
    paddingVertical: 24,
    paddingHorizontal: 20,
    overflow: "hidden",
    shadowColor: "#1B4332",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  cardMobile: {
    paddingVertical: 20,
    paddingHorizontal: 12,
  },
  cardWide: {
    paddingVertical: 36,
    paddingHorizontal: 48,
  },
  mainContainer: {
    flexDirection: "column",
    gap: 24,
  },
  mainContainerWide: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 48,
  },
  textBlock: {
    width: "100%",
  },
  textBlockMobile: {
    alignItems: "center",
  },
  textBlockWide: {
    flex: 1.25,
  },
  logoAndBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  logoAndBadgeRowMobile: {
    justifyContent: "center",
    marginBottom: 6,
  },
  smallLine: {
    width: 24,
    height: 3,
    backgroundColor: "#1B4332",
    borderRadius: 2,
  },
  pageTitle: {
    fontFamily: font.bold ?? font.medium,
    fontSize: 33,
    lineHeight: 40,
    color: "#0F2E22",
    marginBottom: 16,
  },
  pageTitleMobile: {
    fontSize: 18,
    lineHeight: 30,
    textAlign: "center",
    letterSpacing: -0.3,
    marginBottom: 14,
  },
  storyContent: {
    gap: 14,
    marginBottom: 24,
  },
  storyContentMobile: {
    gap: 12,
    marginBottom: 20,
  },
  paragraph: {
    fontFamily: font.regular,
    fontWeight: "400",
    fontSize: 16,
    lineHeight: 28,
    color: "#1E2E3B",
    letterSpacing: -0.2,
  },
  paragraphMobile: {
    fontSize: 14,
    lineHeight: 23,
    letterSpacing: -0.1,
  },
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#1B4332",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 6,
    gap: 6,
  },
  ctaButtonMobile: {
    alignSelf: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  ctaText: {
    fontFamily: font.bold ?? font.medium,
    fontSize: 14,
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});