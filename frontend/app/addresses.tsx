import { useCallback, useRef, useState } from 'react';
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
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { colors, font, fontSize, radius, shadow, spacing } from '@/src/theme';
import { api, ApiError } from '@/src/api/client';
import { Address } from '@/src/types';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { EmptyState } from '@/src/components/EmptyState';
import { Button } from '@/src/components/Button';
import { useToast } from '@/src/context/ToastContext';

const EMPTY = {
  full_name: '',
  mobile: '',
  house: '',
  street: '',
  area: '',
  landmark: '',
  city: '',
  state: '',
  pincode: '',
  address_type: 'Home',
  is_default: false,
};
const TYPES = ['Home', 'Work', 'Other'];
const MAX_CONTENT_W = 960;

const webNoOutline =
  Platform.OS === 'web'
    ? ({ outlineWidth: 0, outlineStyle: 'none' } as any)
    : {};

export default function Addresses() {
  const router = useRouter();
  const { show } = useToast();
  const { width: windowWidth } = useWindowDimensions();
  const isDesktop = windowWidth >= 768;

  const sheet = useRef<BottomSheet>(null);
  const [desktopModalOpen, setDesktopModalOpen] = useState(false);
  const [list, setList] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<any>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setList(await api.get<Address[]>('/addresses', true));
    } catch {}
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/account');
    }
  };

  const openAdd = () => {
    setForm(EMPTY);
    setEditingId(null);
    if (isDesktop) setDesktopModalOpen(true);
    else sheet.current?.expand();
  };

  const openEdit = (a: Address) => {
    setForm({ ...a });
    setEditingId(a.id);
    if (isDesktop) setDesktopModalOpen(true);
    else sheet.current?.expand();
  };

  const closeForm = () => {
    if (isDesktop) setDesktopModalOpen(false);
    else sheet.current?.close();
  };

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const save = async () => {
    for (const f of ['full_name', 'mobile', 'house', 'street', 'city', 'state', 'pincode']) {
      if (!form[f]?.trim()) {
        show('Please fill all required fields', 'error');
        return;
      }
    }
    setSaving(true);
    try {
      if (editingId) await api.put(`/addresses/${editingId}`, form, true);
      else await api.post('/addresses', form, true);
      show('Address saved', 'success');
      closeForm();
      load();
    } catch (e) {
      show(e instanceof ApiError ? e.message : 'Could not save address', 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await api.del(`/addresses/${id}`, true);
      show('Address removed', 'info');
      load();
    } catch {}
  };

  const setDefault = async (id: string) => {
    try {
      await api.put(`/addresses/${id}/default`, {}, true);
      load();
    } catch {}
  };

  const renderFormContent = () => (
    <>
      <View style={styles.formHeader}>
        <View>
          <Text style={styles.sheetTitle}>{editingId ? 'Edit Address' : 'Add New Address'}</Text>
          <Text style={styles.sheetSub}>Enter delivery details for faster checkout</Text>
        </View>
        {isDesktop && (
          <Pressable onPress={closeForm} style={styles.modalCloseBtn} hitSlop={8}>
            <Feather name="x" size={18} color={colors.onSurface} />
          </Pressable>
        )}
      </View>

      <View style={isDesktop ? styles.formRowDesktop : undefined}>
        <View style={isDesktop ? { flex: 1 } : undefined}>
          <Field
            label="Full Name *"
            value={form.full_name}
            onChange={(v: string) => set('full_name', v)}
            testID="af-name"
          />
        </View>
        <View style={isDesktop ? { flex: 1 } : undefined}>
          <Field
            label="Mobile Number *"
            value={form.mobile}
            onChange={(v: string) => set('mobile', v.replace(/[^0-9]/g, ''))}
            keyboardType="number-pad"
            maxLength={10}
            testID="af-mobile"
          />
        </View>
      </View>

      <Field
        label="House / Flat No. *"
        value={form.house}
        onChange={(v: string) => set('house', v)}
        testID="af-house"
      />
      <Field
        label="Street / Locality *"
        value={form.street}
        onChange={(v: string) => set('street', v)}
        testID="af-street"
      />

      <View style={isDesktop ? styles.formRowDesktop : undefined}>
        <View style={isDesktop ? { flex: 1 } : undefined}>
          <Field
            label="Area"
            value={form.area}
            onChange={(v: string) => set('area', v)}
            testID="af-area"
          />
        </View>
        <View style={isDesktop ? { flex: 1 } : undefined}>
          <Field
            label="Landmark"
            value={form.landmark}
            onChange={(v: string) => set('landmark', v)}
            testID="af-landmark"
          />
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <Field
            label="City *"
            value={form.city}
            onChange={(v: string) => set('city', v)}
            testID="af-city"
          />
        </View>
        <View style={{ flex: 1 }}>
          <Field
            label="State *"
            value={form.state}
            onChange={(v: string) => set('state', v)}
            testID="af-state"
          />
        </View>
      </View>

      <Field
        label="PIN Code *"
        value={form.pincode}
        onChange={(v: string) => set('pincode', v.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        maxLength={6}
        testID="af-pincode"
      />

      <Text style={styles.fieldLabel}>Address Type</Text>
      <View style={styles.typeRow}>
        {TYPES.map((t) => (
          <Pressable
            key={t}
            style={[styles.typeChip, form.address_type === t && styles.typeChipActive]}
            onPress={() => set('address_type', t)}
            testID={`af-type-${t}`}
          >
            <Text style={[styles.typeChipText, form.address_type === t && { color: colors.brand }]}>
              {t}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        style={styles.defaultToggle}
        onPress={() => set('is_default', !form.is_default)}
        testID="af-default"
      >
        <Feather name={form.is_default ? 'check-square' : 'square'} size={20} color={colors.brand} />
        <Text style={styles.defaultToggleText}>Set as default address</Text>
      </Pressable>

      {isDesktop ? (
        <View style={styles.modalActions}>
          <Pressable onPress={closeForm} style={styles.cancelBtn}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </Pressable>
          <Button
            title="Save Address"
            fullWidth={false}
            onPress={save}
            loading={saving}
            style={styles.saveBtnDesktop}
            testID="af-save"
          />
        </View>
      ) : (
        <Button
          title="Save Address"
          onPress={save}
          loading={saving}
          style={{ marginTop: spacing.lg }}
          testID="af-save"
        />
      )}
    </>
  );

  return (
    <View style={styles.wrap}>
      <ScreenHeader
        title="Saved Addresses"
        onBack={handleBack}
        
      />

      {!loading && list.length === 0 ? (
        <View style={styles.container}>
          <EmptyState
            icon="map-pin"
            title="No saved addresses"
            subtitle="Add an address to speed up checkout."
            ctaTitle="Add Address"
            onPress={openAdd}
            testID="addresses-empty"
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            <View style={[styles.grid, isDesktop && styles.gridDesktop]}>
              {list.map((a) => (
                <View
                  key={a.id}
                  style={[
                    styles.card,
                    isDesktop && styles.cardDesktop,
                    a.is_default && styles.cardDefault,
                  ]}
                  testID={`address-${a.id}`}
                >
                  <View style={styles.cardBody}>
                    <View style={styles.cardHead}>
                      <View style={styles.typeBadge}>
                        <Feather
                          name={
                            a.address_type === 'Work'
                              ? 'briefcase'
                              : a.address_type === 'Home'
                              ? 'home'
                              : 'map-pin'
                          }
                          size={12}
                          color={colors.onSurfaceMuted}
                        />
                        <Text style={styles.typeText}>{a.address_type}</Text>
                      </View>
                      {a.is_default && (
                        <View style={styles.defaultBadge}>
                          <Text style={styles.defaultText}>DEFAULT</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.name}>{a.full_name}</Text>
                    <Text style={styles.addr}>
                      {a.house}, {a.street}
                      {a.area ? `, ${a.area}` : ''}
                    </Text>
                    <Text style={styles.addr}>
                      {a.city}, {a.state} - {a.pincode}
                    </Text>
                    <Text style={styles.mobile}>Mobile: {a.mobile}</Text>
                  </View>

                  <View style={styles.actions}>
                    {!a.is_default && (
                      <Pressable onPress={() => setDefault(a.id)} testID={`default-${a.id}`}>
                        <Text style={styles.actionText}>Set Default</Text>
                      </Pressable>
                    )}
                    <Pressable onPress={() => openEdit(a)} testID={`edit-${a.id}`}>
                      <Text style={styles.actionText}>Edit</Text>
                    </Pressable>
                    <Pressable onPress={() => remove(a.id)} testID={`delete-${a.id}`}>
                      <Text style={[styles.actionText, { color: colors.error }]}>Delete</Text>
                    </Pressable>
                  </View>
                </View>
              ))}

              {isDesktop && (
                <Pressable style={styles.addTileDesktop} onPress={openAdd}>
                  <View style={styles.addTileIcon}>
                    <Feather name="plus" size={22} color={colors.brand} />
                  </View>
                  <Text style={styles.addTileTitle}>Add New Address</Text>
                  <Text style={styles.addTileSub}>Save another delivery location</Text>
                </Pressable>
              )}
            </View>
          </View>
        </ScrollView>
      )}

      {/* Desktop Modal */}
      <Modal
        visible={isDesktop && desktopModalOpen}
        transparent
        animationType="fade"
        onRequestClose={closeForm}
      >
        <Pressable style={styles.modalBackdrop} onPress={closeForm}>
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {renderFormContent()}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Mobile Bottom Sheet */}
      {!isDesktop && (
        <BottomSheet
          ref={sheet}
          index={-1}
          snapPoints={['85%']}
          enablePanDownToClose
          keyboardBehavior="interactive"
          backdropComponent={(p) => (
            <BottomSheetBackdrop {...p} disappearsOnIndex={-1} appearsOnIndex={0} />
          )}
          handleIndicatorStyle={{ backgroundColor: colors.borderStrong }}
          backgroundStyle={{ backgroundColor: '#FFFFFF' }}
        >
          <KeyboardAwareScrollView
            ScrollViewComponent={BottomSheetScrollView}
            contentContainerStyle={styles.sheet}
            keyboardShouldPersistTaps="handled"
            bottomOffset={24}
          >
            {renderFormContent()}
          </KeyboardAwareScrollView>
        </BottomSheet>
      )}
    </View>
  );
}

function Field({ label, value, onChange, keyboardType, maxLength, testID }: any) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.input, webNoOutline]}
        value={value}
        onChangeText={onChange}
        keyboardType={keyboardType}
        maxLength={maxLength}
        placeholderTextColor={colors.muted}
        testID={testID}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#F3F4F6' },
  scrollContent: {
    paddingVertical: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  container: {
    width: '100%',
    maxWidth: MAX_CONTENT_W,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  headerAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: radius.sm,
  },
  headerAddText: {
    fontFamily: font.semibold,
    fontSize: fontSize.sm,
    color: '#FFFFFF',
  },
  grid: {
    gap: spacing.md,
  },
  gridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadow.soft,
  },
  cardDesktop: {
    width: '48.8%',
    justifyContent: 'space-between',
  },
  cardDefault: {
    borderColor: colors.brand,
  },
  cardBody: {
    flex: 1,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F3F4F6',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  typeText: { fontFamily: font.bold, fontSize: fontSize.xs, color: colors.onSurfaceMuted },
  defaultBadge: {
    backgroundColor: colors.brandSoft,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  defaultText: { fontFamily: font.bold, fontSize: fontSize.xs, color: colors.brand },
  name: { fontFamily: font.bold, fontSize: fontSize.base, color: colors.onSurface },
  addr: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.onSurfaceMuted,
    marginTop: 3,
    lineHeight: 20,
  },
  mobile: {
    fontFamily: font.medium,
    fontSize: fontSize.sm,
    color: colors.onSurface,
    marginTop: spacing.xs + 2,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.xl,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.divider,
  },
  actionText: { fontFamily: font.bold, fontSize: fontSize.sm, color: colors.brand },

  /* Desktop "+ Add New Address" Grid Tile */
  addTileDesktop: {
    width: '48.8%',
    minHeight: 190,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  addTileIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  addTileTitle: {
    fontFamily: font.bold,
    fontSize: fontSize.base,
    color: colors.onSurface,
  },
  addTileSub: {
    fontFamily: font.regular,
    fontSize: fontSize.xs,
    color: colors.muted,
    marginTop: 2,
  },

  /* Desktop Modal */
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 540,
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    ...shadow.float,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formRowDesktop: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.lg,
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
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: font.semibold,
    fontSize: fontSize.sm,
    color: colors.onSurfaceMuted,
  },
  saveBtnDesktop: {
    paddingHorizontal: spacing.xl,
  },

  /* Sheet & Form Fields */
  sheet: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  sheetTitle: { fontFamily: font.extrabold, fontSize: fontSize.xl, color: colors.onSurface },
  sheetSub: { fontFamily: font.regular, fontSize: fontSize.xs, color: colors.muted, marginTop: 2 },
  fieldLabel: { fontFamily: font.semibold, fontSize: fontSize.sm, color: colors.onSurfaceMuted, marginBottom: spacing.xs },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 46,
    fontFamily: font.medium,
    fontSize: fontSize.base,
    color: colors.onSurface,
  },
  typeRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  typeChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: '#FFFFFF',
  },
  typeChipActive: { borderColor: colors.brand, backgroundColor: colors.brandSoft },
  typeChipText: { fontFamily: font.semibold, fontSize: fontSize.sm, color: colors.onSurfaceMuted },
  defaultToggle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs },
  defaultToggleText: { fontFamily: font.semibold, fontSize: fontSize.sm, color: colors.onSurface },
});