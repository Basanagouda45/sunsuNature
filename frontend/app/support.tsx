import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Linking,
  useWindowDimensions,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, fontSize, radius, shadow, spacing } from '@/src/theme';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { useFetch } from '@/src/hooks/useFetch';
import Footer from './(tabs)/footer';

const FAQS = [
  {
    q: 'How are SUNSU powders made?',
    a: 'We gently dehydrate fresh fruits and vegetables at low temperatures to preserve their natural nutrients, then finely mill them into powder — with no added sugar, colours or preservatives.',
  },
  {
    q: 'How do I use the powders?',
    a: 'Add 1–2 tsp to smoothies, milk, water, yogurt or your favourite recipes. Each product includes usage suggestions on its page.',
  },
  {
    q: 'What is the shelf life?',
    a: 'Our powders stay fresh for 12 months from manufacture when stored in a cool, dry place. Always reseal after use.',
  },
  {
    q: 'What are the delivery charges?',
    a: 'Shipping is ₹49 on orders below ₹999, and completely FREE above ₹999 across India.',
  },
  {
    q: 'Can I return a product?',
    a: 'Due to the nature of food products, we accept returns only for damaged or incorrect items. Contact support within 48 hours of delivery.',
  },
];

const LEGAL = [
  {
    title: 'Privacy Policy',
    body: 'We collect only essential details such as your name, contact number, and delivery address to process orders and improve your shopping experience. We never sell your personal information to third parties.',
  },
  {
    title: 'Terms & Conditions',
    body: 'By accessing or ordering from SUNSU, you agree to use our storefront for lawful personal purchases and accept product availability, pricing, and order confirmation terms.',
  },
  {
    title: 'Shipping Policy',
    body: 'Orders are dispatched promptly across serviceable locations in India. Standard delivery charges ₹49 below ₹999 and is free on orders of ₹999 or more.',
  },
  {
    title: 'Return & Refund Policy',
    body: 'Because SUNSU products are food items, returns or replacements are eligible only if an order arrives damaged, leaked, or incorrect. Reach out within 48 hours of delivery with order details.',
  },
  {
    title: 'Cancellation Policy',
    body: 'Orders can be cancelled prior to dispatch from your orders section or by contacting support immediately after placing the order.',
  },
];

const MAX_CONTENT_W = 960;

export default function Support() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const isDesktop = windowWidth >= 768;

  const { data: settings } = useFetch<any>('/settings');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [openLegal, setOpenLegal] = useState<number | null>(null);

  const email = settings?.support_email || 'care@sunsu.in';
  const whatsapp = settings?.whatsapp || '+919000000000';

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/account');
    }
  };

  return (
    <View style={styles.wrap}>
      <ScreenHeader title="Help & Support" onBack={handleBack} />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Get in touch (WhatsApp & Email) */}
          <Text style={styles.sectionTitle}>Get in touch</Text>
          <View style={[styles.contactRow, !isDesktop && styles.contactColMobile]}>
            <ContactCard
              icon="message-circle"
              label="WhatsApp Chat"
              meta="Usually replies within 30 mins"
              isDesktop={isDesktop}
              onPress={() =>
                Linking.openURL(`https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}`)
              }
              testID="contact-whatsapp"
            />
            <ContactCard
              icon="mail"
              label="Email Support"
              meta={email}
              isDesktop={isDesktop}
              onPress={() => Linking.openURL(`mailto:${email}`)}
              testID="contact-email"
            />
          </View>

          {/* Frequently Asked Questions */}
          <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>
            Frequently Asked Questions
          </Text>
          <View style={styles.accordionBox}>
            {FAQS.map((f, i) => {
              const expanded = openFaq === i;
              return (
                <View
                  key={f.q}
                  style={[styles.accordionItem, i < FAQS.length - 1 && styles.rowBorder]}
                >
                  <Pressable
                    style={styles.accordionHead}
                    onPress={() => setOpenFaq(expanded ? null : i)}
                    testID={`faq-${i}`}
                  >
                    <Text style={styles.accordionTitle}>{f.q}</Text>
                    <View style={styles.toggleBadge}>
                      <Feather
                        name={expanded ? 'minus' : 'plus'}
                        size={16}
                        color={colors.brand}
                      />
                    </View>
                  </Pressable>
                  {expanded && <Text style={styles.accordionBody}>{f.a}</Text>}
                </View>
              );
            })}
          </View>

          {/* Legal & Policies */}
          <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>
            Legal & Policies
          </Text>
          <View style={styles.accordionBox}>
            {LEGAL.map((item, i) => {
              const expanded = openLegal === i;
              return (
                <View
                  key={item.title}
                  style={[
                    styles.accordionItem,
                    i < LEGAL.length - 1 && styles.rowBorder,
                  ]}
                >
                  <Pressable
                    style={styles.accordionHead}
                    onPress={() => setOpenLegal(expanded ? null : i)}
                    testID={`legal-${i}`}
                  >
                    <Text style={styles.accordionTitle}>{item.title}</Text>
                    <View style={styles.toggleBadge}>
                      <Feather
                        name={expanded ? 'minus' : 'plus'}
                        size={16}
                        color={colors.brand}
                      />
                    </View>
                  </Pressable>
                  {expanded && <Text style={styles.accordionBody}>{item.body}</Text>}
                </View>
              );
            })}
          </View>

          <Text style={styles.disclaimer}>
            SUNSU products are food items intended to support everyday wellness as part of a
            balanced diet. They are not intended to diagnose, treat, cure or prevent any disease.
          </Text>
        </View>

        <View style={styles.brandFooter}>
          <Footer />
        </View>
      </ScrollView>
    </View>
  );
}

function ContactCard({
  icon,
  label,
  meta,
  isDesktop,
  onPress,
  testID,
}: {
  icon: any;
  label: string;
  meta: string;
  isDesktop: boolean;
  onPress: () => void;
  testID: string;
}) {
  return (
    <Pressable
      style={[styles.contactCard, isDesktop && styles.contactCardDesktop]}
      onPress={onPress}
      testID={testID}
    >
      <View style={styles.contactIcon}>
        <Feather name={icon} size={20} color={colors.brand} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.contactLabel}>{label}</Text>
        <Text style={styles.contactMeta} numberOfLines={1}>
          {meta}
        </Text>
      </View>
      <Feather name="arrow-up-right" size={18} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#F3F4F6' },
  scrollContent: {
    paddingTop: spacing.lg,
  },
  container: {
    width: '100%',
    maxWidth: MAX_CONTENT_W,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  sectionTitle: {
    fontFamily: font.bold,
    fontSize: fontSize.lg,
    color: colors.onSurface,
    marginBottom: spacing.md,
  },
  contactRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  contactColMobile: {
    flexDirection: 'column',
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow.soft,
  },
  contactCardDesktop: {
    flex: 1,
  },
  contactIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactLabel: {
    fontFamily: font.bold,
    fontSize: fontSize.base,
    color: colors.onSurface,
  },
  contactMeta: {
    fontFamily: font.regular,
    fontSize: fontSize.xs,
    color: colors.muted,
    marginTop: 2,
  },
  accordionBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow.soft,
  },
  accordionItem: { paddingHorizontal: spacing.lg },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider },
  accordionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md + 2,
  },
  accordionTitle: {
    flex: 1,
    fontFamily: font.bold,
    fontSize: fontSize.base,
    color: colors.onSurface,
    marginRight: spacing.md,
  },
  toggleBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accordionBody: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.onSurfaceMuted,
    lineHeight: 21,
    paddingBottom: spacing.lg,
  },
  disclaimer: {
    fontFamily: font.regular,
    fontSize: fontSize.xs,
    color: colors.muted,
    lineHeight: 18,
    marginTop: spacing.xl,
  },
  brandFooter: {
    marginTop: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
});