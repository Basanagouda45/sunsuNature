import { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  Platform,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { colors, font, fontSize, radius, spacing } from "@/src/theme";
import { useFetch } from "@/src/hooks/useFetch";
import { useAuth } from "@/src/context/AuthContext";
import { useLocation } from "@/src/context/LocationContext";
import { Category, Product } from "@/src/types";
import HomePageShop from "./homePageShope";
import Footer from "./footer";
import Overview from "../../assets/images/image_mobile.png";
import Overview1 from "../../assets/images/image.png";

// Web / Desktop images (1 - 7)
import Image1 from "../../assets/images/new-1.png";
import Image2 from "../../assets/images/new-2.png";
import Image3 from "../../assets/images/new-3.png";
import Image4 from "../../assets/images/new-4.png";
import Image5 from "../../assets/images/new-5.png";
import Image6 from "../../assets/images/new-6.png";
import Image7 from "../../assets/images/new-7.png";

// Mobile images (8 - 14)
import Image8 from "../../assets/images/m-all.png";
import Image9 from "../../assets/images/dig.png";
import Image10 from "../../assets/images/choc.png";
import Image11 from "../../assets/images/mng.png";
import Image12 from "../../assets/images/nan.png";
import Image13 from "../../assets/images/tropical.png";
import Image14 from "../../assets/images/bery.png";

const HORIZONTAL_PADDING = spacing.lg;
const CARD_GAP = spacing.md;

// Web hero banners
const WEB_BANNERS = [
  { id: "1", image: Image1 },
  { id: "2", image: Image2 },
  { id: "3", image: Image3 },
  { id: "4", image: Image4 },
  { id: "5", image: Image5 },
  { id: "6", image: Image6 },
  { id: "7", image: Image7 },
];

// Mobile hero banners
const MOBILE_BANNERS = [
  { id: "1", image: Image8 },
  { id: "2", image: Image9 },
  { id: "3", image: Image10 },
  { id: "4", image: Image11 },
  { id: "5", image: Image12 },
  { id: "6", image: Image13 },
  { id: "7", image: Image14 },
];

export default function Home() {
  const [refreshing, setRefreshing] = useState(false);
  const { width } = useWindowDimensions();

  const isMobile = width < 768;
  const alignedPad = isMobile ? spacing.xs : spacing.lg;

  // Use tall portrait height on mobile
  const heroHeight = isMobile ? Math.round(width * 1.25) : 580;

  // Select banner images according to device
  const heroBanners = isMobile ? MOBILE_BANNERS : WEB_BANNERS;

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const { location } = useLocation();

  // Horizontal ScrollView refs & state for hero slider
  const heroScrollRef = useRef<ScrollView>(null);
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const isDraggingHeroRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const scrollToHeroIndex = useCallback(
    (index: number, animated = true) => {
      if (!width || heroBanners.length === 0) return;
      const safeIndex =
        ((index % heroBanners.length) + heroBanners.length) % heroBanners.length;
      activeIndexRef.current = safeIndex;
      setActiveHeroIndex(safeIndex);
      heroScrollRef.current?.scrollTo({
        x: safeIndex * width,
        y: 0,
        animated,
      });
    },
    [width, heroBanners.length],
  );

  // Keep current slide aligned when viewport width changes (e.g., rotation/resize)
  useEffect(() => {
    if (width > 0) {
      heroScrollRef.current?.scrollTo({
        x: activeIndexRef.current * width,
        y: 0,
        animated: false,
      });
    }
  }, [width]);

  // Auto-Slide Loop Effect
  useEffect(() => {
    const heroTimer = setInterval(() => {
      if (isDraggingHeroRef.current) return;
      const nextIndex = (activeIndexRef.current + 1) % heroBanners.length;
      scrollToHeroIndex(nextIndex, true);
    }, 6000);

    return () => {
      clearInterval(heroTimer);
    };
  }, [heroBanners.length, scrollToHeroIndex]);

  const handleHeroScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!width) return;
      const offsetX = e.nativeEvent.contentOffset.x;
      const nextIndex = Math.round(offsetX / width);
      if (
        nextIndex >= 0 &&
        nextIndex < heroBanners.length &&
        nextIndex !== activeIndexRef.current
      ) {
        activeIndexRef.current = nextIndex;
        setActiveHeroIndex(nextIndex);
      }
    },
    [width, heroBanners.length],
  );

  const categories = useFetch<Category[]>("/categories");
  const best = useFetch<{ products: Product[] }>(
    "/products?best_seller=true&limit=8",
  );
  const fresh = useFetch<{ products: Product[] }>(
    "/products?is_new=true&limit=8",
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([categories.reload(), best.reload(), fresh.reload()]);
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  }, [categories, best, fresh]);

  const filteredCategories = (categories.data || []).filter((c) => {
    const name = c.name.toLowerCase();
    const slug = c.slug.toLowerCase();
    return (
      !name.includes("immunity") &&
      !slug.includes("immunity") &&
      !name.includes("vegetable") &&
      !slug.includes("vegetable")
    );
  });

  return (
    <View style={styles.wrap}>
      <ScrollView
        style={styles.scrollView}
        nestedScrollEnabled={true}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        contentContainerStyle={{
          flexGrow: 1,
          // paddingBottom: Math.max(insets.bottom, spacing.md),
        }}
        refreshControl={
          Platform.OS !== "web" ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.brand}
            />
          ) : undefined
        }
      >
        {/* Full-Width Automatic & Swipeable Hero Slideshow */}
        <View style={[styles.heroWrap, { height: heroHeight }]}>
          <ScrollView
            ref={heroScrollRef}
            horizontal
            pagingEnabled
            nestedScrollEnabled={true}
            directionalLockEnabled={true}
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            bounces={false}
            scrollEventThrottle={16}
            onScroll={handleHeroScroll}
            onScrollBeginDrag={() => {
              isDraggingHeroRef.current = true;
            }}
            onScrollEndDrag={() => {
              setTimeout(() => {
                isDraggingHeroRef.current = false;
              }, 150);
            }}
            onMomentumScrollEnd={() => {
              isDraggingHeroRef.current = false;
            }}
            style={[
              styles.heroScroll,
              { width, height: heroHeight },
              Platform.OS === "web" &&
                ({
                  scrollSnapType: "x mandatory",
                  WebkitOverflowScrolling: "touch",
                  touchAction: "pan-x pan-y",
                } as any),
            ]}
          >
            {heroBanners.map((item) => (
              <Pressable
                key={item.id}
                style={[
                  styles.hero,
                  { width, height: heroHeight },
                  Platform.OS === "web" &&
                    ({
                      scrollSnapAlign: "start",
                      touchAction: "pan-x pan-y",
                      userSelect: "none",
                    } as any),
                ]}
                onPressIn={(e) => {
                  const { pageX, pageY } = e.nativeEvent;
                  touchStartRef.current = { x: pageX, y: pageY };
                }}
                onPress={(e) => {
                  if (isDraggingHeroRef.current) return;
                  if (touchStartRef.current) {
                    const dx = Math.abs(
                      e.nativeEvent.pageX - touchStartRef.current.x,
                    );
                    const dy = Math.abs(
                      e.nativeEvent.pageY - touchStartRef.current.y,
                    );
                    if (dx > 8 || dy > 8) return;
                  }
                  router.push("/(tabs)/shop");
                }}
                testID="hero-banner"
              >
                <Image
                  source={item.image}
                  style={[
                    styles.heroImage,
                    Platform.OS === "web" &&
                      ({
                        WebkitUserDrag: "none",
                        userSelect: "none",
                      } as any),
                  ]}
                  contentFit="cover"
                  transition={250}
                  pointerEvents="none"
                />
              </Pressable>
            ))}
          </ScrollView>

          {/* Dots Indicator */}
          <View style={styles.dotsContainer}>
            {heroBanners.map((_, idx) => (
              <Pressable
                key={idx}
                hitSlop={8}
                onPress={() => scrollToHeroIndex(idx, true)}
                style={[
                  styles.dot,
                  activeHeroIndex === idx && styles.activeDot,
                ]}
              />
            ))}
          </View>
        </View>

        {/* White Feature Overview Band */}
        <View
          style={[
            styles.overviewWrap,
            { height: isMobile ? 190 : 250 },
          ]}
        >
          <Image
            source={isMobile ? Overview : Overview1}
            style={{
              width: "100%",
              height: isMobile ? 200 : 420,
            }}
            contentFit="contain"
            pointerEvents="none"
          />
        </View>

        {/* Home Page Shop Section */}
        <View style={styles.shopSectionWrap}>
          <HomePageShop />
        </View>

        {/* Footer Component aligned with About SUNSU */}
        <View
          style={[
            styles.footerWrap,
            {
              paddingHorizontal: alignedPad,
              paddingBottom: Math.max(insets.bottom, spacing.lg),
            },
          ]}
        >
          <Footer />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingTop: spacing.xs,
    ...(Platform.OS === "web" ? ({ minHeight: 0 } as any) : null),
  },
  scrollView: {
    flex: 1,
    ...(Platform.OS === "web"
      ? ({ minHeight: 0, touchAction: "pan-y" } as any)
      : null),
  },
  heroWrap: {
    width: "100%",
    position: "relative",
    backgroundColor: "#FAF5EE",
    overflow: "hidden",
  },
  heroScroll: {
    flexGrow: 0,
  },
  hero: {
    overflow: "hidden",
  },
  heroImage: {
    width: "100%",
    height: "100%",
    pointerEvents: "none",
  },
  overviewWrap: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    padding: 0,
    overflow: "hidden",
    zIndex: 2,
  },
  shopSectionWrap: {
    width: "100%",
    backgroundColor: "#F3F4F6",
    zIndex: 1,
  },
  footerWrap: {
    width: "100%",
    paddingTop: spacing.xs,
    backgroundColor: "#F3F4F6",
  },

  // Bottom Dots Indicator
  dotsContainer: {
    position: "absolute",
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    zIndex: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255, 255, 255, 0.55)",
  },
  activeDot: {
    width: 22,
    backgroundColor: "#FFFFFF",
    borderRadius: 4,
  },

  // Category Layout
  categoryContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginTop: spacing.sm,
    gap: CARD_GAP,
  },
  webCategoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: "#F3F4F6",
    padding: 16,
  },

  // Mobile Category Styles
  mobileBannerCard: {
    width: "100%",
    height: 125,
    borderRadius: radius.lg,
    overflow: "hidden",
    justifyContent: "center",
    backgroundColor: colors.surfaceTertiary,
  },
  mobileContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    zIndex: 2,
  },
  mobileTitle: {
    fontFamily: font.extrabold,
    fontSize: 14,
    color: "#FFFFFF",
    marginBottom: 4,
  },
  mobileCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  mobileCtaText: {
    fontFamily: font.bold,
    fontSize: 11,
    color: "#FFFFFF",
  },
  greenArrowCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#059669",
    alignItems: "center",
    justifyContent: "center",
  },

  // Web Category Styles
  webBannerCard: {
    height: 280,
    borderRadius: radius.lg,
    overflow: "hidden",
    justifyContent: "flex-end",
    backgroundColor: colors.surfaceTertiary,
  },
  webContent: {
    padding: spacing.md,
    zIndex: 2,
  },
  webTitle: {
    fontFamily: font.extrabold,
    fontSize: fontSize.sm,
    color: "#FFFFFF",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    lineHeight: 18,
  },
  webCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  webCtaText: {
    fontFamily: font.semibold,
    fontSize: 11,
    color: "#FFFFFF",
  },
});