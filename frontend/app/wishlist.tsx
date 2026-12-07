import { useCallback } from 'react';
import { View, StyleSheet, FlatList, useWindowDimensions } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { spacing } from '@/src/theme';
import { useWishlist } from '@/src/context/WishlistContext';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { ProductCard } from '@/src/components/ProductCard';
import { EmptyState } from '@/src/components/EmptyState';

const GAP = spacing.md;
const MAX_CONTENT_W = 1120;
const MAX_CARD_W = 240;

export default function Wishlist() {
  const router = useRouter();
  const { products, refresh } = useWishlist();
  const { width: winWidth } = useWindowDimensions();

  const contentWidth = Math.min(winWidth, MAX_CONTENT_W);
  const innerWidth = contentWidth - spacing.lg * 2;
  const numColumns = winWidth >= 900 ? 4 : winWidth >= 600 ? 3 : 2;
  const cardWidth = Math.min(
    MAX_CARD_W,
    (innerWidth - GAP * (numColumns - 1)) / numColumns,
  );

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/account');
    }
  };

  return (
    <View style={styles.wrap}>
      <ScreenHeader
        title="Wishlist"
        subtitle={`${products.length} saved`}
        onBack={handleBack}
      />

      {products.length === 0 ? (
        <View style={styles.container}>
          <EmptyState
            icon="heart"
            title="Your wishlist is empty"
            subtitle="Save products you love and find them here later."
            ctaTitle="Explore Products"
            onPress={() => router.push('/(tabs)/shop')}
            testID="wishlist-empty"
          />
        </View>
      ) : (
        <View style={styles.container}>
          <FlatList
            key={`wishlist-grid-${numColumns}`}
            data={products}
            keyExtractor={(p) => p.id}
            numColumns={numColumns}
            columnWrapperStyle={{ gap: GAP }}
            contentContainerStyle={{ padding: spacing.lg }}
            renderItem={({ item }) => (
              <View style={{ width: cardWidth, marginBottom: GAP }}>
                <ProductCard product={item} width={cardWidth} />
              </View>
            )}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#F3F4F6' },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_CONTENT_W,
    alignSelf: 'center',
  },
});