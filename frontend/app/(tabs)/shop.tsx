import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  FlatList,
  Modal,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
} from "@gorhom/bottom-sheet";

import { colors, font, fontSize, radius, shadow, spacing } from "@/src/theme";
import { api } from "@/src/api/client";
import { Category, Product } from "@/src/types";
import { useFetch } from "@/src/hooks/useFetch";
import { ProductCard } from "@/src/components/ProductCard";
import { ProductCardSkeleton } from "@/src/components/Skeleton";
import { EmptyState } from "@/src/components/EmptyState";
import { Button } from "@/src/components/Button";
import { Chip } from "@/src/components/Chip";
import Footer from "./footer";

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

const MAX_CONTENT_W = 1040;

export default function Shop() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const params = useLocalSearchParams<{
    category?: string;
    need?: string;
  }>();

  const NUM_COLUMNS = isDesktop ? 3 : 2;
  const pagePad = isDesktop ? spacing.lg : spacing.md;
  const GAP = isDesktop ? spacing.lg : spacing.sm + 4;
  const contentWidth = Math.min(width, MAX_CONTENT_W);
  const innerWidth = contentWidth - pagePad * 2;
  const CARD_W = (innerWidth - GAP * (NUM_COLUMNS - 1)) / NUM_COLUMNS;

  const categories = useFetch<Category[]>("/categories");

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

  const filterSheet = useRef<BottomSheet>(null);
  const sortSheet = useRef<BottomSheet>(null);

  useEffect(() => {
    if (params.category) setSelectedCat(params.category);
    if (params.need) setNeed(params.need);
  }, [params.category, params.need]);

  const query = useMemo(() => {
    const q = new URLSearchParams();
    if (selectedCat && selectedCat !== "all") q.set("category", selectedCat);
    if (need) q.set("need", need);
    if (sort) q.set("sort", sort);
    if (dietary) q.set("dietary", dietary);
    if (priceRange !== null) {
      q.set("min_price", String(PRICE_RANGES[priceRange].min));
      q.set("max_price", String(PRICE_RANGES[priceRange].max));
    }
    if (minRating) q.set("min_rating", "4");
    if (inStock) q.set("in_stock", "true");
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

  const activeFilterCount =
    (dietary ? 1 : 0) +
    (priceRange !== null ? 1 : 0) +
    (minRating ? 1 : 0) +
    (inStock ? 1 : 0);

  const resetFilters = () => {
    setDietary(null);
    setPriceRange(null);
    setMinRating(false);
    setInStock(false);
    setNeed(undefined);
  };

  const openSort = () => {
    if (isDesktop) setDesktopSortOpen(true);
    else sortSheet.current?.expand();
  };

  const closeSort = () => {
    if (isDesktop) setDesktopSortOpen(false);
    else sortSheet.current?.close();
  };

  const openFilter = () => {
    if (isDesktop) setDesktopFilterOpen(true);
    else filterSheet.current?.expand();
  };

  const closeFilter = () => {
    if (isDesktop) setDesktopFilterOpen(false);
    else filterSheet.current?.close();
  };

  const cats = [
    { id: "all", slug: "all", name: "All" } as any,
    ...(categories.data || []),
  ];

  const skeletonCount = NUM_COLUMNS * 2;
  const activeSortLabel = SORTS.find((s) => s.key === sort)?.label;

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

  const renderCategoryList = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[
        styles.chipRow,
        { paddingHorizontal: pagePad },
      ]}
      style={isDesktop ? { flex: 1 } : undefined}
    >
      {cats.map((c) => (
        <Chip
          key={c.slug}
          label={c.name}
          active={selectedCat === c.slug}
          onPress={() => setSelectedCat(c.slug)}
          testID={`cat-chip-${c.slug}`}
        />
      ))}
    </ScrollView>
  );

  const renderActionButtons = (mobile?: boolean) => (
    <View style={mobile ? styles.mobileToolbar : styles.actionGroup}>
      <Pressable
        style={[styles.pillBtn, mobile && styles.mobilePillBtn]}
        onPress={openSort}
        testID="sort-button"
      >
        <Feather name="sliders" size={14} color={colors.onSurface} />
        <Text style={styles.pillBtnText} numberOfLines={1}>
          {activeSortLabel}
        </Text>
        {isDesktop && (
          <Feather name="chevron-down" size={14} color={colors.muted} />
        )}
      </Pressable>

      <Pressable
        style={[
          styles.pillBtn,
          mobile && styles.mobilePillBtn,
          activeFilterCount > 0 && styles.pillBtnActive,
        ]}
        onPress={openFilter}
        testID="filter-button"
      >
        <Feather
          name="filter"
          size={14}
          color={activeFilterCount > 0 ? colors.brand : colors.onSurface}
        />
        <Text
          style={[
            styles.pillBtnText,
            activeFilterCount > 0 && { color: colors.brand },
          ]}
        >
          Filters{activeFilterCount ? ` (${activeFilterCount})` : ""}
        </Text>
      </Pressable>
    </View>
  );

  return (
    <View style={styles.wrap}>
      {/* Top Header */}
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + (isDesktop ? spacing.sm : spacing.xs) },
        ]}
      >
        <View style={styles.headerInner}>
          <View style={[styles.headerRow, { paddingHorizontal: pagePad }]}>
            <Text style={[styles.title, !isDesktop && styles.mobileTitle]}>
              Shop SUNSU
            </Text>
          </View>

          {need && (
            <View style={[styles.needBanner, { marginHorizontal: pagePad }]}>
              <Text style={styles.needBannerText}>
                Filtered by need: {need.replace("-", " ")}
              </Text>
              <Pressable onPress={() => setNeed(undefined)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.brand} />
              </Pressable>
            </View>
          )}

          {isDesktop ? (
            <View style={[styles.controlsBar, { paddingRight: pagePad }]}>
              {renderCategoryList()}
              {renderActionButtons(false)}
            </View>
          ) : (
            <>
              {renderCategoryList()}
              {renderActionButtons(true)}
            </>
          )}
        </View>
      </View>

      {/* Scrollable Body with Centered Grid + Full-Width Footer */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.container}>
            <FlatList
              key={`skeleton-grid-${NUM_COLUMNS}`}
              data={Array.from({ length: skeletonCount })}
              keyExtractor={(_, index) => `skeleton-${index}`}
              numColumns={NUM_COLUMNS}
              scrollEnabled={false}
              columnWrapperStyle={{ gap: GAP }}
              contentContainerStyle={[
                styles.gridPad,
                { paddingHorizontal: pagePad },
              ]}
              renderItem={() => (
                <View style={{ width: CARD_W, marginBottom: GAP }}>
                  <ProductCardSkeleton width={CARD_W} />
                </View>
              )}
            />
          </View>
        ) : error ? (
          <View style={[styles.container, { flex: 1 }]}>
            <EmptyState
              icon="wifi-off"
              title="Couldn't load products"
              subtitle={error}
              ctaTitle="Retry"
              onPress={load}
              testID="shop-error"
            />
          </View>
        ) : products.length === 0 ? (
          <View style={[styles.container, { flex: 1 }]}>
            <EmptyState
              icon="search"
              title="No products found"
              subtitle="Try adjusting your filters."
              ctaTitle="Clear Filters"
              onPress={resetFilters}
              testID="shop-empty"
            />
          </View>
        ) : (
          <View style={styles.container}>
            <FlatList
              key={`product-grid-${NUM_COLUMNS}`}
              data={products}
              keyExtractor={(p) => p.id}
              numColumns={NUM_COLUMNS}
              scrollEnabled={false}
              columnWrapperStyle={{ gap: GAP }}
              contentContainerStyle={[
                styles.gridPad,
                { paddingHorizontal: pagePad },
              ]}
              renderItem={({ item }) => (
                <View
                  style={[
                    styles.cardFrame,
                    { width: CARD_W, marginBottom: GAP },
                  ]}
                >
                  <ProductCard product={item} width={CARD_W} />
                </View>
              )}
            />
          </View>
        )}

        <View
          style={[
            styles.fullFooterWrap,
            {
              paddingHorizontal: isDesktop ? spacing.lg : spacing.xs,
              paddingBottom: isDesktop ? spacing.xl : Math.max(insets.bottom, 20),
            },
          ]}
        >
          <Footer />
        </View>
      </ScrollView>

      {/* Desktop Sort & Filter Modals */}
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

      {/* Mobile Sort & Filter Bottom Sheets */}
      {!isDesktop && (
        <>
          <BottomSheet
            ref={sortSheet}
            index={-1}
            snapPoints={[420]}
            enablePanDownToClose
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
            <BottomSheetView style={styles.sheet}>
              {renderSortBody()}
            </BottomSheetView>
          </BottomSheet>

          <BottomSheet
            ref={filterSheet}
            index={-1}
            snapPoints={[560]}
            enablePanDownToClose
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
            <BottomSheetView style={styles.sheet}>
              {renderFilterBody()}
            </BottomSheetView>
          </BottomSheet>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  header: {
    backgroundColor: "#FFFFFF",
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  headerInner: {
    width: "100%",
    maxWidth: MAX_CONTENT_W,
    alignSelf: "center",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: spacing.xs + 2,
  },
  title: {
    fontFamily: font.extrabold,
    fontSize: fontSize["2xl"],
    color: colors.onSurface,
  },
  mobileTitle: {
    fontSize: fontSize.xl,
  },
  needBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
    backgroundColor: colors.brandSoft,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  needBannerText: {
    fontFamily: font.semibold,
    fontSize: fontSize.sm,
    color: colors.brand,
    textTransform: "capitalize",
  },
  controlsBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  chipRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    alignItems: "center",
  },
  actionGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs + 2,
  },
  mobileToolbar: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.sm,
  },
  pillBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    height: 36,
  },
  mobilePillBtn: {
    flex: 1,
    height: 38,
  },
  pillBtnActive: {
    borderColor: colors.brand,
    backgroundColor: colors.brandSoft,
  },
  pillBtnText: {
    fontFamily: font.semibold,
    fontSize: fontSize.xs,
    color: colors.onSurface,
  },
  container: {
    width: "100%",
    maxWidth: MAX_CONTENT_W,
    alignSelf: "center",
  },
  gridPad: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  fullFooterWrap: {
    width: "100%",
    marginTop: spacing.xxl,
  },
  cardFrame: {
    backgroundColor: "#FFFFFF",
    borderRadius: radius.md,
    ...shadow.soft,
  },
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