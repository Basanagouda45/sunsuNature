// import React, {
//   useCallback,
//   useEffect,
//   useMemo,
//   useRef,
//   useState,
// } from "react";

// import {
//   View,
//   Text,
//   StyleSheet,
//   Pressable,
//   FlatList,
//   useWindowDimensions,
// } from "react-native";

// import { useSafeAreaInsets } from "react-native-safe-area-context";
// import { useLocalSearchParams, useRouter } from "expo-router";
// import { Feather } from "@expo/vector-icons";

// import {
//   BottomSheetModal,
//   BottomSheetModalProvider,
//   BottomSheetBackdrop,
//   BottomSheetView,
// } from "@gorhom/bottom-sheet";

// import { colors, font, fontSize, spacing } from "@/src/theme";

// import { api } from "@/src/api/client";
// import { Category, Product } from "@/src/types";
// import { useFetch } from "@/src/hooks/useFetch";
// import { ProductCard } from "@/src/components/ProductCard";
// import { ProductCardSkeleton } from "@/src/components/Skeleton";
// import { EmptyState } from "@/src/components/EmptyState";
// import { Button } from "@/src/components/Button";
// import { Chip } from "@/src/components/Chip";
// import AboutUsScreen from "./about";

// /* =========================================================
//    CONSTANTS
//    ========================================================= */

// const GAP = spacing.md;

// const SORTS = [
//   { key: "recommended", label: "Recommended" },
//   { key: "best_selling", label: "Best Selling" },
//   { key: "newest", label: "Newest" },
//   { key: "price_asc", label: "Price: Low to High" },
//   { key: "price_desc", label: "Price: High to Low" },
//   { key: "rating", label: "Rating" },
// ];

// const DIETARY = ["Vegan", "Gluten-Free", "Organic"];

// const PRICE_RANGES = [
//   {
//     label: "Under ₹300",
//     min: 0,
//     max: 300,
//   },
//   {
//     label: "₹300 - ₹600",
//     min: 300,
//     max: 600,
//   },
//   {
//     label: "₹600 - ₹1000",
//     min: 600,
//     max: 1000,
//   },
//   {
//     label: "Above ₹1000",
//     min: 1000,
//     max: 99999,
//   },
// ];

// /* =========================================================
//    HOME PAGE SHOP
//    ========================================================= */

// export default function HomePageShop() {
//   const insets = useSafeAreaInsets();
//   const router = useRouter();
//   const { width } = useWindowDimensions();

//   const isMobile = width < 768;
//   const numColumns =
//     width >= 1400 ? 5 : width >= 1100 ? 4 : width >= 768 ? 3 : 2;
//   const cardWidth =
//     (width - spacing.lg * 2 - GAP * (numColumns - 1)) / numColumns;

//   const params = useLocalSearchParams<{
//     category?: string;
//     need?: string;
//   }>();

//   /* =======================================================
//      CATEGORY DATA
//      ======================================================= */

//   const categories = useFetch<Category[]>("/categories");

//   const [selectedCat, setSelectedCat] = useState<string>(
//     params.category || "all",
//   );

//   /* =======================================================
//      FILTER STATE
//      ======================================================= */

//   const [need, setNeed] = useState<string | undefined>(params.need);

//   const [sort, setSort] = useState("recommended");

//   const [dietary, setDietary] = useState<string | null>(null);

//   const [priceRange, setPriceRange] = useState<number | null>(null);

//   const [minRating, setMinRating] = useState(false);

//   const [inStock, setInStock] = useState(false);

//   /* =======================================================
//      PRODUCT STATE
//      ======================================================= */

//   const [products, setProducts] = useState<Product[]>([]);

//   const [loading, setLoading] = useState(true);

//   const [error, setError] = useState<string | null>(null);

//   /* =======================================================
//      BOTTOM SHEETS
//      ======================================================= */

//   const filterSheetRef = useRef<BottomSheetModal>(null);

//   const sortSheetRef = useRef<BottomSheetModal>(null);

//   /* =======================================================
//      UPDATE URL PARAMETER STATE
//      ======================================================= */

//   useEffect(() => {
//     if (params.category) {
//       setSelectedCat(params.category);
//     }

//     if (params.need) {
//       setNeed(params.need);
//     }
//   }, [params.category, params.need]);

//   /* =======================================================
//      BUILD PRODUCT QUERY
//      ======================================================= */

//   const query = useMemo(() => {
//     const q = new URLSearchParams();

//     if (selectedCat && selectedCat !== "all") {
//       q.set("category", selectedCat);
//     }

//     if (need) {
//       q.set("need", need);
//     }

//     if (sort) {
//       q.set("sort", sort);
//     }

//     if (dietary) {
//       q.set("dietary", dietary);
//     }

//     if (priceRange !== null) {
//       q.set("min_price", String(PRICE_RANGES[priceRange].min));

//       q.set("max_price", String(PRICE_RANGES[priceRange].max));
//     }

//     if (minRating) {
//       q.set("min_rating", "4");
//     }

//     if (inStock) {
//       q.set("in_stock", "true");
//     }

//     q.set("limit", "50");

//     return q.toString();
//   }, [selectedCat, need, sort, dietary, priceRange, minRating, inStock]);

//   /* =======================================================
//      LOAD PRODUCTS
//      ======================================================= */

//   const load = useCallback(async () => {
//     setLoading(true);
//     setError(null);

//     try {
//       const res = await api.get<{
//         products: Product[];
//       }>(`/products?${query}`);

//       setProducts(res.products);
//     } catch (e: any) {
//       setError(e?.message || "Unable to load products");
//     } finally {
//       setLoading(false);
//     }
//   }, [query]);

//   /* =======================================================
//      LOAD WHEN QUERY CHANGES
//      ======================================================= */

//   useEffect(() => {
//     load();
//   }, [load]);

//   /* =======================================================
//      RESET FILTERS
//      ======================================================= */

//   const resetFilters = () => {
//     setDietary(null);
//     setPriceRange(null);
//     setMinRating(false);
//     setInStock(false);
//     setNeed(undefined);
//   };

//   /* =======================================================
//      BOTTOM SHEET BACKDROP
//      ======================================================= */

//   const renderBackdrop = useCallback(
//     (props: any) => (
//       <BottomSheetBackdrop
//         {...props}
//         disappearsOnIndex={-1}
//         appearsOnIndex={0}
//         pressBehavior="close"
//       />
//     ),
//     [],
//   );

//   /* =====================================================
//      CENTERED SECTION HEADER
//      ===================================================== */

//   const renderSectionHeader = () => (
//     <View style={styles.sectionHeaderWrap}>
//       <View style={styles.centeredHeader}>
//         {/* Left balancing spacer to keep title strictly centered */}
//         <View style={[styles.headerSide, isMobile && styles.headerSideMobile]} />

//         <Text
//           style={[styles.centeredTitle, isMobile && styles.centeredTitleMobile]}
//           numberOfLines={1}
//         >
//           Customer Favorites
//         </Text>

//         <View
//           style={[
//             styles.headerSide,
//             isMobile && styles.headerSideMobile,
//             styles.headerRight,
//           ]}
//         >
//           {/* <Pressable
//             onPress={() => router.push("/(tabs)/shop")}
//             hitSlop={8}
//             style={({ pressed }) => [
//               styles.seeAllBtn,
//               pressed && { opacity: 0.7 },
//             ]}
//           >
//             <Text style={styles.seeAllText}>See all</Text>
//             <Feather name="chevron-right" size={16} color={colors.brand} />
//           </Pressable> */}
//         </View>
//       </View>
//     </View>
//   );

//   /* =======================================================
//      UI
//      ======================================================= */

//   return (
//     <BottomSheetModalProvider>
//       <View style={[styles.wrap, isMobile && styles.wrapMobile]}>
//         {loading ? (
//           <View>
//             <View style={styles.sectionBg}>
//               <View style={{ paddingHorizontal: spacing.lg }}>
//                 {renderSectionHeader()}
//               </View>
//               <View style={[styles.gridPad, styles.contentBelowHeader]}>
//                 <View style={styles.gridRow}>
//                   {Array.from({
//                     length: numColumns * 2,
//                   }).map((_, i) => (
//                     <View
//                       key={i}
//                       style={{
//                         marginBottom: GAP,
//                       }}
//                     >
//                       <ProductCardSkeleton width={cardWidth} />
//                     </View>
//                   ))}
//                 </View>
//               </View>
//             </View>
//             <AboutUsScreen />
//           </View>
//         ) : error ? (
//           <View>
//             <View style={[styles.sectionBg, styles.stateSectionPad]}>
//               <View style={{ paddingHorizontal: spacing.lg }}>
//                 {renderSectionHeader()}
//               </View>
//               <View style={styles.contentBelowHeader}>
//                 <EmptyState
//                   icon="wifi-off"
//                   title="Couldn't load products"
//                   subtitle={error}
//                   ctaTitle="Retry"
//                   onPress={load}
//                   testID="shop-error"
//                 />
//               </View>
//             </View>
//             <AboutUsScreen />
//           </View>
//         ) : products.length === 0 ? (
//           <View>
//             <View style={[styles.sectionBg, styles.stateSectionPad]}>
//               <View style={{ paddingHorizontal: spacing.lg }}>
//                 {renderSectionHeader()}
//               </View>
//               <View style={styles.contentBelowHeader}>
//                 <EmptyState
//                   icon="search"
//                   title="No products found"
//                   subtitle="Try adjusting your filters."
//                   ctaTitle="Clear Filters"
//                   onPress={resetFilters}
//                   testID="shop-empty"
//                 />
//               </View>
//             </View>
//             <AboutUsScreen />
//           </View>
//         ) : (
//           <FlatList
//             data={products}
//             keyExtractor={(p) => p.id}
//             numColumns={numColumns}
//             key={`grid-${numColumns}`}
//             ListHeaderComponent={renderSectionHeader}
//             ListHeaderComponentStyle={styles.listHeaderSpacing}
//             ListFooterComponent={
//               <View style={styles.footerBleed}>
//                 <AboutUsScreen />
//               </View>
//             }
//             columnWrapperStyle={styles.columnWrapper}
//             contentContainerStyle={styles.gridPad}
//             showsVerticalScrollIndicator={false}
//             renderItem={({ item, index }) => (
//               <View
//                 style={[
//                   styles.cardWrapper,
//                   index < numColumns && styles.firstRowCardTopMargin,
//                 ]}
//               >
//                 <ProductCard product={item} width={cardWidth} />
//               </View>
//             )}
//           />
//         )}

//         {/* =================================================
//             SORT SHEET
//             ================================================= */}

//         <BottomSheetModal
//           ref={sortSheetRef}
//           snapPoints={[420]}
//           enablePanDownToClose
//           backdropComponent={renderBackdrop}
//           handleIndicatorStyle={{
//             backgroundColor: colors.borderStrong,
//           }}
//           backgroundStyle={{
//             backgroundColor: colors.card,
//           }}
//         >
//           <BottomSheetView style={styles.sheet}>
//             <Text style={styles.sheetTitle}>Sort By</Text>

//             {SORTS.map((s) => (
//               <Pressable
//                 key={s.key}
//                 style={styles.sortRow}
//                 onPress={() => {
//                   setSort(s.key);
//                   sortSheetRef.current?.dismiss();
//                 }}
//                 testID={`sort-${s.key}`}
//               >
//                 <Text
//                   style={[
//                     styles.sortLabel,
//                     sort === s.key && {
//                       color: colors.brand,
//                       fontFamily: font.bold,
//                     },
//                   ]}
//                 >
//                   {s.label}
//                 </Text>

//                 {sort === s.key && (
//                   <Feather name="check" size={18} color={colors.brand} />
//                 )}
//               </Pressable>
//             ))}
//           </BottomSheetView>
//         </BottomSheetModal>

//         {/* =================================================
//             FILTER SHEET
//             ================================================= */}

//         <BottomSheetModal
//           ref={filterSheetRef}
//           snapPoints={[560]}
//           enablePanDownToClose
//           backdropComponent={renderBackdrop}
//           handleIndicatorStyle={{
//             backgroundColor: colors.borderStrong,
//           }}
//           backgroundStyle={{
//             backgroundColor: colors.card,
//           }}
//         >
//           <BottomSheetView style={styles.sheet}>
//             <Text style={styles.sheetTitle}>Filters</Text>

//             {/* PRICE */}
//             <Text style={styles.filterGroup}>Price</Text>
//             <View style={styles.filterChips}>
//               {PRICE_RANGES.map((p, i) => (
//                 <Chip
//                   key={p.label}
//                   label={p.label}
//                   active={priceRange === i}
//                   onPress={() => setPriceRange(priceRange === i ? null : i)}
//                 />
//               ))}
//             </View>

//             {/* DIETARY */}
//             <Text style={styles.filterGroup}>Dietary</Text>
//             <View style={styles.filterChips}>
//               {DIETARY.map((d) => (
//                 <Chip
//                   key={d}
//                   label={d}
//                   active={dietary === d}
//                   onPress={() => setDietary(dietary === d ? null : d)}
//                 />
//               ))}
//             </View>

//             {/* OTHER */}
//             <Text style={styles.filterGroup}>Other</Text>
//             <View style={styles.filterChips}>
//               <Chip
//                 label="4★ & above"
//                 active={minRating}
//                 onPress={() => setMinRating(!minRating)}
//               />

//               <Chip
//                 label="In stock only"
//                 active={inStock}
//                 onPress={() => setInStock(!inStock)}
//               />
//             </View>

//             {/* ACTION BUTTONS */}
//             <View style={styles.sheetActions}>
//               <Button
//                 title="Reset"
//                 variant="secondary"
//                 onPress={resetFilters}
//                 style={{ flex: 1 }}
//                 testID="filter-reset"
//               />

//               <Button
//                 title="Apply"
//                 onPress={() => filterSheetRef.current?.dismiss()}
//                 style={{ flex: 1 }}
//                 testID="filter-apply"
//               />
//             </View>
//           </BottomSheetView>
//         </BottomSheetModal>
//       </View>
//     </BottomSheetModalProvider>
//   );
// }

// /* =========================================================
//    STYLES
//    ========================================================= */

// const styles = StyleSheet.create({
//   wrap: {
//     flex: 1,
//     backgroundColor: "#F8F9FA",
//     marginTop: 64,
//   },
//   wrapMobile:{
//     marginTop:30
//   },

//   sectionBg: {
//     backgroundColor: "#F8F9FA",
//   },

//   stateSectionPad: {
//     paddingBottom: spacing.xxxl,
//   },

//   /* =====================================================
//      CENTERED SECTION HEADER
//      ===================================================== */

//   sectionHeaderWrap: {
//     paddingTop: spacing.xxl,
//   },

//   centeredHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//   },

//   headerSide: {
//     width: 80,
//   },

//   headerSideMobile: {
//     width: 60,
//   },

//   headerRight: {
//     alignItems: "flex-end",
//   },

//   centeredTitle: {
//     flex: 1,
//     textAlign: "center",
//     fontFamily: font.bold,
//     fontWeight: "700",
//     fontSize: 33,
//     lineHeight: 34,
//     color: "#162B45",
//     letterSpacing: -0.6,
//   },

//   centeredTitleMobile: {
//     fontSize: 18,
//     lineHeight: 24,
//     letterSpacing: -0.3,
//   },

//   seeAllBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 2,
//     paddingVertical: 4,
//     paddingLeft: 8,
//   },

//   seeAllText: {
//     fontFamily: font.semibold,
//     fontSize: fontSize.sm,
//     color: colors.brand,
//   },

//   /* =====================================================
//      32PX SPACING BELOW HEADER
//      ===================================================== */

//   listHeaderSpacing: {
//     marginBottom: 0,
//   },

//   firstRowCardTopMargin: {
//     marginTop: 32,
//   },

//   contentBelowHeader: {
//     marginTop: 32,
//   },

//   /* =====================================================
//      PRODUCT GRID
//      ===================================================== */

//   gridPad: {
//     paddingHorizontal: spacing.lg,
//     backgroundColor: "#F8F9FA",
//   },

//   footerBleed: {
//     marginHorizontal: -spacing.lg,
//     marginTop: spacing.xl,
//     backgroundColor: "#F8F9FA",
//   },

//   columnWrapper: {
//     gap: GAP,
//   },

//   cardWrapper: {
//     marginBottom: GAP,
//   },

//   gridRow: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//   },

//   /* =====================================================
//      BOTTOM SHEETS
//      ===================================================== */

//   sheet: {
//     padding: spacing.lg,
//     paddingBottom: spacing.xxl,
//   },

//   sheetTitle: {
//     fontFamily: font.bold,
//     fontSize: fontSize.xl,
//     color: colors.onSurface,
//     marginBottom: spacing.md,
//   },

//   sortRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     paddingVertical: spacing.md,
//     borderBottomWidth: StyleSheet.hairlineWidth,
//     borderBottomColor: colors.divider,
//   },

//   sortLabel: {
//     fontFamily: font.medium,
//     fontSize: fontSize.lg,
//     color: colors.onSurface,
//   },

//   /* =====================================================
//      FILTERS
//      ===================================================== */

//   filterGroup: {
//     fontFamily: font.bold,
//     fontSize: fontSize.base,
//     color: colors.onSurfaceMuted,
//     marginTop: spacing.lg,
//     marginBottom: spacing.sm,
//   },

//   filterChips: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: spacing.sm,
//   },

//   sheetActions: {
//     flexDirection: "row",
//     gap: spacing.md,
//     marginTop: spacing.xl,
//   },
// });


import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Modal,
  useWindowDimensions,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";

import {
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetBackdrop,
  BottomSheetView,
} from "@gorhom/bottom-sheet";

import { colors, font, fontSize, radius, shadow, spacing } from "@/src/theme";

import { api } from "@/src/api/client";
import { Product } from "@/src/types";
import { ProductCard } from "@/src/components/ProductCard";
import { ProductCardSkeleton } from "@/src/components/Skeleton";
import { EmptyState } from "@/src/components/EmptyState";
import { Button } from "@/src/components/Button";
import { Chip } from "@/src/components/Chip";
import AboutUsScreen from "./about";

/* =========================================================
   CONSTANTS
   ========================================================= */

const MAX_CONTENT_W = 1040;
const DESKTOP_FEATURED_COUNT = 6; // 3 in 1st row + 3 in 2nd row
const DESKTOP_ROW_SIZE = 3;

const SORTS = [
  { key: "recommended", label: "Recommended" },
  { key: "best_selling", label: "Best Selling" },
  { key: "newest", label: "Newest" },
  { key: "price_asc", label: "Price: Low to High" },
  { key: "price_desc", label: "Price: High to Low" },
  { key: "rating", label: "Rating" },
];

const DIETARY = ["Vegan", "Gluten-Free", "Organic"];

const PRICE_RANGES = [
  { label: "Under ₹300", min: 0, max: 300 },
  { label: "₹300 - ₹600", min: 300, max: 600 },
  { label: "₹600 - ₹1000", min: 600, max: 1000 },
  { label: "Above ₹1000", min: 1000, max: 99999 },
];

/* =========================================================
   HOME PAGE SHOP
   ========================================================= */

export default function HomePageShop() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width } = useWindowDimensions();

  const isDesktop = width >= 768;
  const isMobile = !isDesktop;

  const numColumns = isDesktop ? 3 : 2;
  const pagePad = isDesktop ? spacing.lg : spacing.md;
  const GAP = isDesktop ? spacing.lg : spacing.sm + 4;
  const contentWidth = Math.min(width, MAX_CONTENT_W);
  const innerWidth = contentWidth - pagePad * 2;
  const cardWidth = (innerWidth - GAP * (numColumns - 1)) / numColumns;

  const params = useLocalSearchParams<{
    category?: string;
    need?: string;
  }>();

  const [selectedCat, setSelectedCat] = useState<string>(
    params.category || "all",
  );
  const [need, setNeed] = useState<string | undefined>(params.need);
  const [sort, setSort] = useState("recommended");
  const [dietary, setDietary] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState<number | null>(null);
  const [minRating, setMinRating] = useState(false);
  const [inStock, setInStock] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [desktopSortOpen, setDesktopSortOpen] = useState(false);
  const [desktopFilterOpen, setDesktopFilterOpen] = useState(false);

  const filterSheetRef = useRef<BottomSheetModal>(null);
  const sortSheetRef = useRef<BottomSheetModal>(null);

  useEffect(() => {
    if (params.category) setSelectedCat(params.category);
    if (params.need) setNeed(params.need);
  }, [params.category, params.need]);

  const query = useMemo(() => {
    const q = new URLSearchParams();

    if (selectedCat && selectedCat !== "all") {
      q.set("category", selectedCat);
    }
    if (need) {
      q.set("need", need);
    }
    if (sort) {
      q.set("sort", sort);
    }
    if (dietary) {
      q.set("dietary", dietary);
    }
    if (priceRange !== null) {
      q.set("min_price", String(PRICE_RANGES[priceRange].min));
      q.set("max_price", String(PRICE_RANGES[priceRange].max));
    }
    if (minRating) {
      q.set("min_rating", "4");
    }
    if (inStock) {
      q.set("in_stock", "true");
    }

    q.set("limit", "50");
    return q.toString();
  }, [selectedCat, need, sort, dietary, priceRange, minRating, inStock]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await api.get<{ products: Product[] }>(`/products?${query}`);
      setProducts(res.products);
    } catch (e: any) {
      setError(e?.message || "Unable to load products");
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  const desktopRows = useMemo(() => {
    const featured = products.slice(0, DESKTOP_FEATURED_COUNT);
    const rows: Product[][] = [];

    for (let i = 0; i < featured.length; i += DESKTOP_ROW_SIZE) {
      rows.push(featured.slice(i, i + DESKTOP_ROW_SIZE));
    }

    return rows;
  }, [products]);

  const resetFilters = () => {
    setDietary(null);
    setPriceRange(null);
    setMinRating(false);
    setInStock(false);
    setNeed(undefined);
  };

  const openSort = () => {
    if (isDesktop) setDesktopSortOpen(true);
    else sortSheetRef.current?.present();
  };

  const closeSort = () => {
    if (isDesktop) setDesktopSortOpen(false);
    else sortSheetRef.current?.dismiss();
  };

  const openFilter = () => {
    if (isDesktop) setDesktopFilterOpen(true);
    else filterSheetRef.current?.present();
  };

  const closeFilter = () => {
    if (isDesktop) setDesktopFilterOpen(false);
    else filterSheetRef.current?.dismiss();
  };

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        pressBehavior="close"
      />
    ),
    [],
  );

  const renderSectionHeader = () => (
    <View style={styles.sectionHeaderWrap}>
      <View style={styles.centeredHeader}>
        <View style={[styles.headerSide, isMobile && styles.headerSideMobile]} />

        <Text
          style={[styles.centeredTitle, isMobile && styles.centeredTitleMobile]}
          numberOfLines={1}
        >
          Customer Favorites
        </Text>

        <View
          style={[
            styles.headerSide,
            isMobile && styles.headerSideMobile,
            styles.headerRight,
          ]}
        >
          {/* <Pressable
            onPress={() => router.push("/(tabs)/shop")}
            hitSlop={8}
            style={({ pressed }) => [
              styles.seeAllBtn,
              pressed && { opacity: 0.75 },
            ]}
            testID="home-favorites-see-all"
          >
            <Text style={styles.seeAllText}>See all</Text>
            <Feather name="chevron-right" size={15} color={colors.brand} />
          </Pressable> */}
        </View>
      </View>
    </View>
  );

  const renderSortBody = () => (
    <>
      <View style={styles.sheetHead}>
        <Text style={styles.sheetTitle}>Sort By</Text>
        {isDesktop && (
          <Pressable onPress={closeSort} style={styles.closeBtn} hitSlop={8}>
            <Feather name="x" size={18} color={colors.onSurface} />
          </Pressable>
        )}
      </View>

      {SORTS.map((s) => {
        const selected = sort === s.key;
        return (
          <Pressable
            key={s.key}
            style={[styles.sortRow, selected && styles.sortRowActive]}
            onPress={() => {
              setSort(s.key);
              closeSort();
            }}
            testID={`sort-${s.key}`}
          >
            <Text
              style={[
                styles.sortLabel,
                selected && { color: colors.brand, fontFamily: font.bold },
              ]}
            >
              {s.label}
            </Text>
            {selected && <Feather name="check" size={18} color={colors.brand} />}
          </Pressable>
        );
      })}
    </>
  );

  const renderFilterBody = () => (
    <>
      <View style={styles.sheetHead}>
        <Text style={styles.sheetTitle}>Filters</Text>
        {isDesktop && (
          <Pressable onPress={closeFilter} style={styles.closeBtn} hitSlop={8}>
            <Feather name="x" size={18} color={colors.onSurface} />
          </Pressable>
        )}
      </View>

      <Text style={styles.filterGroup}>Price</Text>
      <View style={styles.filterChips}>
        {PRICE_RANGES.map((p, i) => (
          <Chip
            key={p.label}
            label={p.label}
            active={priceRange === i}
            onPress={() => setPriceRange(priceRange === i ? null : i)}
          />
        ))}
      </View>

      <Text style={styles.filterGroup}>Dietary</Text>
      <View style={styles.filterChips}>
        {DIETARY.map((d) => (
          <Chip
            key={d}
            label={d}
            active={dietary === d}
            onPress={() => setDietary(dietary === d ? null : d)}
          />
        ))}
      </View>

      <Text style={styles.filterGroup}>Other</Text>
      <View style={styles.filterChips}>
        <Chip
          label="4★ & above"
          active={minRating}
          onPress={() => setMinRating(!minRating)}
        />
        <Chip
          label="In stock only"
          active={inStock}
          onPress={() => setInStock(!inStock)}
        />
      </View>

      <View style={styles.sheetActions}>
        <Button
          title="Reset"
          variant="secondary"
          onPress={resetFilters}
          style={{ flex: 1 }}
          testID="filter-reset"
        />
        <Button
          title="Apply"
          onPress={closeFilter}
          style={{ flex: 1 }}
          testID="filter-apply"
        />
      </View>
    </>
  );

  const isEmpty = isMobile ? products.length === 0 : desktopRows.length === 0;
  const skeletonCount = isDesktop ? DESKTOP_FEATURED_COUNT : numColumns * 2;

  return (
    <BottomSheetModalProvider>
      <View style={[styles.wrap, isMobile && styles.wrapMobile]}>
        {loading ? (
          <View>
            <View style={styles.sectionBg}>
              <View style={[styles.container, { paddingHorizontal: pagePad }]}>
                {renderSectionHeader()}
              </View>
              <View
                style={[
                  styles.container,
                  styles.gridPad,
                  styles.contentBelowHeader,
                  { paddingHorizontal: pagePad },
                ]}
              >
                <View style={[styles.gridRow, { gap: GAP }]}>
                  {Array.from({ length: skeletonCount }).map((_, i) => (
                    <View
                      key={i}
                      style={{ width: cardWidth, marginBottom: GAP }}
                    >
                      <ProductCardSkeleton width={cardWidth} />
                    </View>
                  ))}
                </View>
              </View>
            </View>
            <AboutUsScreen />
          </View>
        ) : error ? (
          <View>
            <View style={[styles.sectionBg, styles.stateSectionPad]}>
              <View style={[styles.container, { paddingHorizontal: pagePad }]}>
                {renderSectionHeader()}
              </View>
              <View style={[styles.container, styles.contentBelowHeader]}>
                <EmptyState
                  icon="wifi-off"
                  title="Couldn't load products"
                  subtitle={error}
                  ctaTitle="Retry"
                  onPress={load}
                  testID="shop-error"
                />
              </View>
            </View>
            <AboutUsScreen />
          </View>
        ) : isEmpty ? (
          <View>
            <View style={[styles.sectionBg, styles.stateSectionPad]}>
              <View style={[styles.container, { paddingHorizontal: pagePad }]}>
                {renderSectionHeader()}
              </View>
              <View style={[styles.container, styles.contentBelowHeader]}>
                <EmptyState
                  icon="search"
                  title="No products found"
                  subtitle="Try adjusting your filters."
                  ctaTitle="Clear Filters"
                  onPress={resetFilters}
                  testID="shop-empty"
                />
              </View>
            </View>
            <AboutUsScreen />
          </View>
        ) : isMobile ? (
          <FlatList
            data={products}
            keyExtractor={(p) => p.id}
            numColumns={numColumns}
            key={`grid-${numColumns}`}
            scrollEnabled={false}
            ListHeaderComponent={renderSectionHeader}
            ListHeaderComponentStyle={styles.listHeaderSpacing}
            ListFooterComponent={<AboutUsScreen />}
            columnWrapperStyle={[styles.columnWrapper, { gap: GAP }]}
            contentContainerStyle={[
              styles.gridPad,
              { paddingHorizontal: pagePad },
            ]}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) => (
              <View
                style={[
                  styles.cardFrame,
                  { width: cardWidth, marginBottom: GAP },
                  index < numColumns && styles.firstRowCardTopMargin,
                ]}
              >
                <ProductCard product={item} width={cardWidth} />
              </View>
            )}
          />
        ) : (
          <View>
            <View
              style={[
                styles.container,
                styles.gridPad,
                { paddingHorizontal: pagePad },
              ]}
            >
              {renderSectionHeader()}
              <View style={styles.desktopRowsWrap}>
                {desktopRows.map((rowItems, rowIndex) => (
                  <View
                    key={`row-${rowIndex}`}
                    style={[
                      styles.centeredDesktopRow,
                      { gap: GAP },
                      rowIndex === 0 && styles.firstRowCardTopMargin,
                    ]}
                  >
                    {rowItems.map((item) => (
                      <View
                        key={item.id}
                        style={[
                          styles.cardFrame,
                          { width: cardWidth, marginBottom: GAP },
                        ]}
                      >
                        <ProductCard product={item} width={cardWidth} />
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            </View>
            <AboutUsScreen />
          </View>
        )}

        {/* =================================================
            DESKTOP SORT & FILTER MODALS
            ================================================= */}

        <Modal
          visible={isDesktop && desktopSortOpen}
          transparent
          animationType="fade"
          onRequestClose={closeSort}
        >
          <Pressable style={styles.modalBackdrop} onPress={closeSort}>
            <Pressable
              style={styles.modalCard}
              onPress={(e) => e.stopPropagation()}
            >
              {renderSortBody()}
            </Pressable>
          </Pressable>
        </Modal>

        <Modal
          visible={isDesktop && desktopFilterOpen}
          transparent
          animationType="fade"
          onRequestClose={closeFilter}
        >
          <Pressable style={styles.modalBackdrop} onPress={closeFilter}>
            <Pressable
              style={styles.modalCard}
              onPress={(e) => e.stopPropagation()}
            >
              {renderFilterBody()}
            </Pressable>
          </Pressable>
        </Modal>

        {/* =================================================
            MOBILE SORT & FILTER BOTTOM SHEETS
            ================================================= */}

        {!isDesktop && (
          <>
            <BottomSheetModal
              ref={sortSheetRef}
              snapPoints={[420]}
              enablePanDownToClose
              backdropComponent={renderBackdrop}
              handleIndicatorStyle={{ backgroundColor: colors.borderStrong }}
              backgroundStyle={{ backgroundColor: "#F3F4F6" }}
            >
              <BottomSheetView style={styles.sheet}>
                {renderSortBody()}
              </BottomSheetView>
            </BottomSheetModal>

            <BottomSheetModal
              ref={filterSheetRef}
              snapPoints={[560]}
              enablePanDownToClose
              backdropComponent={renderBackdrop}
              handleIndicatorStyle={{ backgroundColor: colors.borderStrong }}
              backgroundStyle={{ backgroundColor: "#F3F4F6" }}
            >
              <BottomSheetView style={styles.sheet}>
                {renderFilterBody()}
              </BottomSheetView>
            </BottomSheetModal>
          </>
        )}
      </View>
    </BottomSheetModalProvider>
  );
}

/* =========================================================
   STYLES
   ========================================================= */

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    marginTop: 64,
  },
  wrapMobile: {
    marginTop: 30,
  },

  sectionBg: {
    backgroundColor: "#F3F4F6",
  },

  stateSectionPad: {
    paddingBottom: spacing.xxxl,
  },

  container: {
    width: "100%",
    maxWidth: MAX_CONTENT_W,
    alignSelf: "center",
    backgroundColor: "#F3F4F6",
  },

  /* =====================================================
     CENTERED SECTION HEADER
     ===================================================== */

  sectionHeaderWrap: {
    // marginTop: spacing.xl,
    // paddingTop: spacing.md,
  },

  centeredHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerSide: {
    width: 84,
  },

  headerSideMobile: {
    width: 68,
  },

  headerRight: {
    alignItems: "flex-end",
  },

  centeredTitle: {
    flex: 1,
    textAlign: "center",
    fontFamily: font.bold,
    fontWeight: "700",
    fontSize: 33,
    lineHeight: 34,
    color: "#162B45",
    letterSpacing: -0.6,
  },

  centeredTitleMobile: {
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.3,
  },

  seeAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingVertical: 4,
    paddingLeft: 8,
  },

  seeAllText: {
    fontFamily: font.semibold,
    fontSize: fontSize.sm,
    color: colors.brand,
  },

  /* =====================================================
     32PX SPACING BELOW HEADER
     ===================================================== */

  listHeaderSpacing: {
    marginBottom: 0,
  },

  firstRowCardTopMargin: {
    marginTop: 32,
  },

  contentBelowHeader: {
    marginTop: 32,
  },

  /* =====================================================
     PRODUCT GRID
     ===================================================== */

  gridPad: {
    backgroundColor: "#F3F4F6",
  },

  desktopRowsWrap: {
    width: "100%",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
  },

  centeredDesktopRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    width: "100%",
  },

  columnWrapper: {
    justifyContent: "flex-start",
  },

  cardFrame: {
    backgroundColor: "#FFFFFF",
    borderRadius: radius.md,
    ...shadow.soft,
  },

  gridRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },

  /* =====================================================
     MODALS & BOTTOM SHEETS
     ===================================================== */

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
    backgroundColor: "#F3F4F6",
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    ...shadow.float,
  },

  sheetHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },

  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },

  sheet: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    backgroundColor: "#F3F4F6",
  },

  sheetTitle: {
    fontFamily: font.bold,
    fontSize: fontSize.xl,
    color: colors.onSurface,
  },

  sortRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },

  sortRowActive: {
    backgroundColor: colors.brandSoft,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 0,
    marginVertical: 2,
  },

  sortLabel: {
    fontFamily: font.medium,
    fontSize: fontSize.base,
    color: colors.onSurface,
  },

  /* =====================================================
     FILTERS
     ===================================================== */

  filterGroup: {
    fontFamily: font.bold,
    fontSize: fontSize.sm,
    color: colors.onSurfaceMuted,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },

  filterChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },

  sheetActions: {
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.xl,
  },
});