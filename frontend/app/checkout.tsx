// import { useCallback, useState } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   Pressable,
//   Platform,
//   useWindowDimensions,
// } from "react-native";
// import { Image } from "expo-image";
// import { Feather, FontAwesome } from "@expo/vector-icons";
// import { useSafeAreaInsets } from "react-native-safe-area-context";
// import { useFocusEffect, useRouter } from "expo-router";
// import { colors, font, fontSize, radius, spacing, rupee } from "@/src/theme";
// import { api, ApiError } from "@/src/api/client";
// import { Address } from "@/src/types";
// import { useCart } from "@/src/context/CartContext";
// import { useToast } from "@/src/context/ToastContext";
// import { ScreenHeader } from "@/src/components/ScreenHeader";
// import { Button } from "@/src/components/Button";
// import React from "react";

// const STEPS = ["Address", "Summary", "Payment"];
// const RAZORPAY_KEY_ID = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_Tu7bxjsswtwXYA";

// interface RazorpaySuccessResponse {
//   razorpay_payment_id: string;
//   razorpay_order_id?: string;
//   razorpay_signature?: string;
// }

// interface CheckoutResponse {
//   id?: string;
//   order_id?: string;
//   razorpay_order_id?: string;
//   amount_paise?: number;
//   amount?: number;
//   currency?: string;
//   key_id?: string;
//   customer_name?: string;
//   customer_phone?: string;
//   customer_email?: string;
// }

// declare global {
//   interface Window {
//     Razorpay?: any;
//   }
// }

// function loadRazorpayScript(): Promise<boolean> {
//   return new Promise((resolve) => {
//     if (typeof window === "undefined") return resolve(false);
//     if (window.Razorpay) return resolve(true);

//     const existing = document.getElementById("razorpay-checkout-js");
//     if (existing) {
//       existing.addEventListener("load", () => resolve(true));
//       existing.addEventListener("error", () => resolve(false));
//       return;
//     }

//     const script = document.createElement("script");
//     script.id = "razorpay-checkout-js";
//     script.src = "https://checkout.razorpay.com/v1/checkout.js";
//     script.async = true;
//     script.onload = () => resolve(true);
//     script.onerror = () => resolve(false);
//     document.body.appendChild(script);
//   });
// }

// export default function Checkout() {
//   const insets = useSafeAreaInsets();
//   const router = useRouter();
//   const { width } = useWindowDimensions();
//   const isWebDesktop = Platform.OS === "web" && width >= 768;

//   const { items, totals, refresh } = useCart();
//   const { show } = useToast();

//   const [step, setStep] = useState(0);
//   const [addresses, setAddresses] = useState<Address[]>([]);
//   const [selectedAddr, setSelectedAddr] = useState<string | null>(null);
//   const [payment, setPayment] = useState<"cod" | "razorpay">("cod");
//   const [placing, setPlacing] = useState(false);

//   const loadAddresses = async () => {
//     try {
//       const res = await api.get<Address[]>("/addresses", true);
//       setAddresses(res);
//       const def = res.find((a) => a.is_default) || res[0];
//       if (def && !selectedAddr) setSelectedAddr(def.id);
//     } catch {}
//   };

//   useFocusEffect(
//     useCallback(() => {
//       loadAddresses();
//       refresh(); /* eslint-disable-next-line */
//     }, []),
//   );

//   const openRazorpayCheckout = async (
//     orderData: CheckoutResponse,
//     addr?: Address,
//   ): Promise<RazorpaySuccessResponse> => {
//     const keyId = orderData.key_id || RAZORPAY_KEY_ID;
//     const amountInPaise =
//       typeof orderData.amount_paise === "number"
//         ? orderData.amount_paise
//         : Math.round((orderData.amount ?? totals.total) * 100);

//     if (Platform.OS === "web") {
//       if (!keyId) {
//         throw new Error(
//           "Razorpay Key ID is missing. Set EXPO_PUBLIC_RAZORPAY_KEY_ID or return key_id from /checkout.",
//         );
//       }
//       const scriptLoaded = await loadRazorpayScript();
//       if (!scriptLoaded || !window.Razorpay) {
//         throw new Error("Unable to load Razorpay checkout.");
//       }

//       return new Promise<RazorpaySuccessResponse>((resolve, reject) => {
//         const options: Record<string, any> = {
//           key: keyId,
//           amount: amountInPaise,
//           currency: orderData.currency || "INR",
//           name: "SUNSU NATURE",
//           description: `Order #${orderData.id || orderData.order_id || ""}`,
//           ...(orderData.razorpay_order_id
//             ? { order_id: orderData.razorpay_order_id }
//             : {}),
//           prefill: {
//             name: addr?.full_name || orderData.customer_name || "",
//             contact: addr?.mobile || orderData.customer_phone || "",
//             email: orderData.customer_email || "",
//           },
//           method: {
//             upi: true,
//             card: true,
//             netbanking: true,
//           },
//           theme: {
//             color: colors.brand,
//           },
//           handler: (response: RazorpaySuccessResponse) => {
//             resolve(response);
//           },
//           modal: {
//             ondismiss: () => {
//               reject(new Error("Payment cancelled"));
//             },
//           },
//         };

//         const rzp = new window.Razorpay(options);
//         rzp.on("payment.failed", (err: any) => {
//           reject(
//             new Error(err?.error?.description || "Razorpay payment failed"),
//           );
//         });
//         rzp.open();
//       });
//     }

//     // Native Android / iOS via react-native-razorpay if linked in a dev/prebuild client
//     try {
//       const mod = await import("react-native-razorpay");
//       const RazorpayCheckout = mod.default;
//       if (!RazorpayCheckout?.open) {
//         throw new Error("Native Razorpay SDK unavailable");
//       }
//       const res = await RazorpayCheckout.open({
//         description: `Order #${orderData.id || orderData.order_id || ""}`,
//         currency: orderData.currency || "INR",
//         key: keyId,
//         amount: amountInPaise,
//         name: "SUNSU NATURE",
//         ...(orderData.razorpay_order_id
//           ? { order_id: orderData.razorpay_order_id }
//           : {}),
//         prefill: {
//           email: orderData.customer_email || "",
//           contact: addr?.mobile || orderData.customer_phone || "",
//           name: addr?.full_name || orderData.customer_name || "",
//         },
//         theme: { color: colors.brand },
//       });
//       return res as RazorpaySuccessResponse;
//     } catch (err: any) {
//       throw new Error(
//         err?.description ||
//           err?.message ||
//           "Razorpay native SDK requires a custom dev build (not Expo Go).",
//       );
//     }
//   };

//   const placeOrder = async () => {
//     if (!selectedAddr) {
//       show("Please select an address", "error");
//       setStep(0);
//       return;
//     }
//     setPlacing(true);
//     try {
//       const activeAddr = addresses.find((a) => a.id === selectedAddr);
//       const order = await api.post<CheckoutResponse>(
//         "/checkout",
//         {
//           address_id: selectedAddr,
//           coupon_code: totals.coupon_code,
//           payment_method: payment,
//         },
//         true,
//       );

//       const finalOrderId = order.id || order.order_id || "";

//       if (payment === "razorpay") {
//         const paymentRes = await openRazorpayCheckout(order, activeAddr);
//         try {
//           await api.post(
//             "/payments/razorpay/verify",
//             {
//               order_id: finalOrderId,
//               razorpay_order_id:
//               paymentRes.razorpay_order_id || order.razorpay_order_id,
//               razorpay_payment_id: paymentRes.razorpay_payment_id,
//               razorpay_signature: paymentRes.razorpay_signature,
//             },
//             true,
//           );
//         } catch {
//           // If backend doesn't have /payments/razorpay/verify yet, keep order flow smooth
//         }
//       }

//       await refresh();
//       show("Order placed!", "success");
//       router.replace(`/order-confirmation/${finalOrderId}`);
//     } catch (e: any) {
//       const msg =
//         e instanceof ApiError
//           ? e.message
//           : e?.message || "Order failed. Please try again.";
//       show(msg, "error");
//       if (e instanceof ApiError && e.status === 409) {
//         refresh();
//         router.replace("/(tabs)/cart");
//       }
//     } finally {
//       setPlacing(false);
//     }
//   };

//   const next = () => {
//     if (step === 0 && !selectedAddr) {
//       show("Select a delivery address", "error");
//       return;
//     }
//     if (step < 2) setStep(step + 1);
//     else placeOrder();
//   };

//   const handleSelectPayment = async (method: "cod" | "razorpay") => {
//     setPayment(method);
//     if (method === "razorpay" && Platform.OS === "web") {
//       // Preload Razorpay script when UPI/Razorpay is selected so the modal opens right away
//       await loadRazorpayScript();
//     }
//   };

//   const selectedAddressObj = addresses.find((a) => a.id === selectedAddr);

//  const renderMobileStepper = () => (
//     <View style={styles.stepper}>
//       {STEPS.map((s, i) => {
//         const active = i === step;
//         const done = i < step;
//         return (
//           <React.Fragment key={s}>
//             <View style={styles.mobileStepUnit}>
//               <View
//                 style={[
//                   styles.stepDot,
//                   (active || done) && styles.stepDotActive,
//                 ]}
//               >
//                 {done ? (
//                   <Feather name="check" size={12} color={colors.onBrand} />
//                 ) : (
//                   <Text
//                     style={[
//                       styles.stepNum,
//                       (active || done) && { color: colors.onBrand },
//                     ]}
//                   >
//                     {i + 1}
//                   </Text>
//                 )}
//               </View>
//               <Text
//                 numberOfLines={1}
//                 style={[
//                   styles.stepLabel,
//                   active && { color: colors.brand, fontFamily: font.bold },
//                   done && { color: colors.onSurface, fontFamily: font.semibold },
//                 ]}
//               >
//                 {s}
//               </Text>
//             </View>
//             {i < STEPS.length - 1 && (
//               <View
//                 style={[styles.mobileStepLine, done && styles.stepLineActive]}
//               />
//             )}
//           </React.Fragment>
//         );
//       })}
//     </View>
//   );

//   const renderAddressStep = () => (
//     <View style={isWebDesktop ? webStyles.cardPanel : undefined}>
//       <View style={styles.rowBetween}>
//         <View>
//           <Text
//             style={isWebDesktop ? webStyles.panelTitle : styles.sectionTitle}
//           >
//             Delivery Address
//           </Text>
//           {isWebDesktop && (
//             <Text style={webStyles.panelSub}>
//               Select where your order should be delivered
//             </Text>
//           )}
//         </View>
//         <Pressable
//           onPress={() => router.push("/addresses")}
//           style={isWebDesktop ? webStyles.addBtn : undefined}
//           testID="checkout-manage-address"
//         >
//           {isWebDesktop && (
//             <Feather name="plus" size={14} color={colors.brand} />
//           )}
//           <Text style={styles.link}>
//             {isWebDesktop ? "Add New" : "+ Add New"}
//           </Text>
//         </Pressable>
//       </View>

//       {addresses.length === 0 ? (
//         <Pressable
//           style={[styles.addAddr, isWebDesktop && webStyles.addAddrWeb]}
//           onPress={() => router.push("/addresses")}
//           testID="checkout-add-address"
//         >
//           <Feather name="plus-circle" size={20} color={colors.brand} />
//           <Text style={styles.addAddrText}>Add a delivery address</Text>
//         </Pressable>
//       ) : (
//         <View style={isWebDesktop ? webStyles.addrGrid : undefined}>
//           {addresses.map((a) => {
//             const active = selectedAddr === a.id;
//             return (
//               <Pressable
//                 key={a.id}
//                 style={[
//                   styles.addrCard,
//                   isWebDesktop && webStyles.addrCardWeb,
//                   active && styles.addrCardActive,
//                   isWebDesktop && active && webStyles.addrCardActiveWeb,
//                 ]}
//                 onPress={() => setSelectedAddr(a.id)}
//                 testID={`checkout-addr-${a.id}`}
//               >
//                 <Feather
//                   name={active ? "check-circle" : "circle"}
//                   size={20}
//                   color={active ? colors.brand : colors.border}
//                 />
//                 <View style={{ flex: 1 }}>
//                   <View style={isWebDesktop ? webStyles.addrHeader : undefined}>
//                     <Text style={styles.addrName}>{a.full_name}</Text>
//                     <View
//                       style={
//                         isWebDesktop
//                           ? [webStyles.badge, active && webStyles.badgeActive]
//                           : undefined
//                       }
//                     >
//                       <Text
//                         style={
//                           isWebDesktop
//                             ? [
//                                 webStyles.badgeText,
//                                 active && webStyles.badgeTextActive,
//                               ]
//                             : styles.addrName
//                         }
//                       >
//                         {isWebDesktop ? a.address_type : `• ${a.address_type}`}
//                       </Text>
//                     </View>
//                   </View>
//                   <Text style={styles.addrText}>
//                     {a.house}, {a.street}, {a.city}, {a.state} - {a.pincode}
//                   </Text>
//                   <Text style={styles.addrText}>Mobile: {a.mobile}</Text>
//                 </View>
//               </Pressable>
//             );
//           })}
//         </View>
//       )}
//     </View>
//   );

//   const renderSummaryStep = () => (
//     <View style={isWebDesktop ? webStyles.cardPanel : undefined}>
//       <Text style={isWebDesktop ? webStyles.panelTitle : styles.sectionTitle}>
//         Order Summary
//       </Text>
//       {items.map((it) => (
//         <View
//           key={`${it.product_id}-${it.variant_id}`}
//           style={[styles.itemRow, isWebDesktop && webStyles.itemRowWeb]}
//         >
//           <Image
//             source={{ uri: it.image }}
//             style={[styles.itemImg, isWebDesktop && webStyles.itemImgWeb]}
//             contentFit="cover"
//           />
//           <View style={{ flex: 1 }}>
//             <Text style={styles.itemName} numberOfLines={1}>
//               {it.name}
//             </Text>
//             <Text style={styles.itemMeta}>
//               {it.weight} • Qty {it.quantity}
//             </Text>
//           </View>
//           <Text style={styles.itemPrice}>{rupee(it.line_total)}</Text>
//         </View>
//       ))}

//       {!isWebDesktop && (
//         <View style={styles.bill}>
//           <Row label="Item total (MRP)" value={rupee(totals.mrp_total)} />
//           {totals.product_discount > 0 && (
//             <Row
//               label="Discount"
//               value={`- ${rupee(totals.product_discount)}`}
//               green
//             />
//           )}
//           {totals.coupon_discount > 0 && (
//             <Row
//               label={`Coupon (${totals.coupon_code})`}
//               value={`- ${rupee(totals.coupon_discount)}`}
//               green
//             />
//           )}
//           <Row
//             label="Shipping"
//             value={totals.shipping === 0 ? "FREE" : rupee(totals.shipping)}
//             green={totals.shipping === 0}
//           />
//           <View style={styles.billDivider} />
//           <Row label="Total" value={rupee(totals.total)} bold />
//         </View>
//       )}

//       {!totals.coupon_code && (
//         <Pressable
//           style={[styles.couponPrompt, isWebDesktop && webStyles.couponPromptWeb]}
//           onPress={() => router.push("/(tabs)/cart")}
//           testID="checkout-add-coupon"
//         >
//           <Feather name="tag" size={16} color={colors.brand} />
//           <Text style={styles.couponPromptText}>
//             Have a coupon? Apply it in cart
//           </Text>
//         </Pressable>
//       )}
//     </View>
//   );

//   const renderPaymentStep = () => (
//     <View style={isWebDesktop ? webStyles.cardPanel : undefined}>
//       <Text style={isWebDesktop ? webStyles.panelTitle : styles.sectionTitle}>
//         Payment Method
//       </Text>
//       <Pressable
//         style={[
//           styles.payOption,
//           isWebDesktop && webStyles.payOptionWeb,
//           payment === "cod" && styles.payActive,
//         ]}
//         onPress={() => handleSelectPayment("cod")}
//         testID="pay-cod"
//       >
//         <Feather
//           name={payment === "cod" ? "check-circle" : "circle"}
//           size={20}
//           color={payment === "cod" ? colors.brand : colors.border}
//         />
//         <View style={styles.payIcon}>
//           <FontAwesome name="rupee" size={18} color={colors.brand} />
//         </View>
//         <View style={{ flex: 1 }}>
//           <Text style={styles.payTitle}>Cash on Delivery</Text>
//           <Text style={styles.paySub}>Pay when your order arrives</Text>
//         </View>
//       </Pressable>

//       <Pressable
//         style={[
//           styles.payOption,
//           isWebDesktop && webStyles.payOptionWeb,
//           payment === "razorpay" && styles.payActive,
//         ]}
//         onPress={() => handleSelectPayment("razorpay")}
//         testID="pay-razorpay"
//       >
//         <Feather
//           name={payment === "razorpay" ? "check-circle" : "circle"}
//           size={20}
//           color={payment === "razorpay" ? colors.brand : colors.border}
//         />
//         <View style={styles.payIcon}>
//           <Feather name="smartphone" size={18} color={colors.brand} />
//         </View>
//         <View style={{ flex: 1 }}>
//           <Text style={styles.payTitle}>UPI / Cards / Netbanking</Text>
//           <Text style={styles.paySub}>
//             GPay, PhonePe, Paytm, BHIM UPI & more via Razorpay
//           </Text>
//         </View>
//       </Pressable>

//       <View style={styles.secureNote}>
//         <Feather name="lock" size={14} color={colors.success} />
//         <Text style={styles.secureText}>
//           Payments are verified securely on our servers.
//         </Text>
//       </View>
//     </View>
//   );

//   // ---------------- WEB DESKTOP LAYOUT (width >= 768 on web) ----------------
//   if (isWebDesktop) {
//     return (
//       <View style={[styles.wrap, webStyles.wrap]}>
//         <ScreenHeader
//           title="Checkout"
//           onBack={() => (step > 0 ? setStep(step - 1) : router.back())}
//         />

//         <View style={webStyles.stepperBar}>
//           <View style={webStyles.stepperContainer}>
//             {STEPS.map((s, i) => {
//               const done = i < step;
//               const current = i === step;
//               return (
//                 <View key={s} style={webStyles.stepItem}>
//                   <Pressable
//                     style={webStyles.stepBtn}
//                     onPress={() => {
//                       if (i < step) setStep(i);
//                     }}
//                     disabled={i >= step}
//                   >
//                     <View
//                       style={[
//                         styles.stepDot,
//                         webStyles.stepDotWeb,
//                         (done || current) && styles.stepDotActive,
//                       ]}
//                     >
//                       {done ? (
//                         <Feather
//                           name="check"
//                           size={13}
//                           color={colors.onBrand}
//                         />
//                       ) : (
//                         <Text
//                           style={[
//                             styles.stepNum,
//                             current && { color: colors.onBrand },
//                           ]}
//                         >
//                           {i + 1}
//                         </Text>
//                       )}
//                     </View>
//                     <Text
//                       style={[
//                         styles.stepLabel,
//                         webStyles.stepLabelWeb,
//                         current && {
//                           color: colors.brand,
//                           fontFamily: font.bold,
//                         },
//                         done && {
//                           color: colors.onSurface,
//                           fontFamily: font.semibold,
//                         },
//                       ]}
//                     >
//                       {s}
//                     </Text>
//                   </Pressable>
//                   {i < STEPS.length - 1 && (
//                     <View
//                       style={[
//                         styles.stepLine,
//                         webStyles.stepLineWeb,
//                         done && styles.stepLineActive,
//                       ]}
//                     />
//                   )}
//                 </View>
//               );
//             })}
//           </View>
//         </View>

//         <ScrollView
//           contentContainerStyle={webStyles.scrollBody}
//           showsVerticalScrollIndicator={false}
//         >
//           <View style={webStyles.twoCol}>
//             <View style={webStyles.leftCol}>
//               {step === 0 && renderAddressStep()}
//               {step === 1 && renderSummaryStep()}
//               {step === 2 && renderPaymentStep()}
//             </View>

//             <View style={webStyles.rightCol}>
//               <View style={webStyles.sidebarCard}>
//                 <Text style={webStyles.sidebarTitle}>Price Details</Text>

//                 <View style={webStyles.sidebarBill}>
//                   <Row
//                     label={`Items (${items.length})`}
//                     value={rupee(totals.mrp_total)}
//                   />
//                   {totals.product_discount > 0 && (
//                     <Row
//                       label="Discount"
//                       value={`- ${rupee(totals.product_discount)}`}
//                       green
//                     />
//                   )}
//                   {totals.coupon_discount > 0 && (
//                     <Row
//                       label={`Coupon (${totals.coupon_code})`}
//                       value={`- ${rupee(totals.coupon_discount)}`}
//                       green
//                     />
//                   )}
//                   <Row
//                     label="Shipping"
//                     value={
//                       totals.shipping === 0 ? "FREE" : rupee(totals.shipping)
//                     }
//                     green={totals.shipping === 0}
//                   />
//                   <View style={styles.billDivider} />
//                   <Row label="Payable Total" value={rupee(totals.total)} bold />
//                 </View>

//                 {selectedAddressObj && (
//                   <View style={webStyles.deliverBox}>
//                     <View style={webStyles.deliverHeader}>
//                       <Feather name="map-pin" size={14} color={colors.brand} />
//                       <Text style={webStyles.deliverLabel}>Delivering to</Text>
//                     </View>
//                     <Text style={webStyles.deliverName} numberOfLines={1}>
//                       {selectedAddressObj.full_name} •{" "}
//                       {selectedAddressObj.address_type}
//                     </Text>
//                     <Text style={webStyles.deliverAddr} numberOfLines={2}>
//                       {selectedAddressObj.house}, {selectedAddressObj.street},{" "}
//                       {selectedAddressObj.city} - {selectedAddressObj.pincode}
//                     </Text>
//                   </View>
//                 )}

//                 <Button
//                   title={
//                     step < 2
//                       ? "Continue"
//                       : payment === "razorpay"
//                         ? "Pay with Razorpay"
//                         : "Place Order"
//                   }
//                   onPress={next}
//                   loading={placing}
//                   fullWidth
//                   style={{ marginTop: spacing.lg }}
//                   icon={step < 2 ? "arrow-right" : "check"}
//                   testID="checkout-next"
//                 />

//                 <View style={webStyles.sidebarTrust}>
//                   <Feather name="shield" size={14} color={colors.success} />
//                   <Text style={webStyles.sidebarTrustText}>
//                     100% clean-label • Secure order processing
//                   </Text>
//                 </View>
//               </View>
//             </View>
//           </View>
//         </ScrollView>
//       </View>
//     );
//   }

//   // ---------------- MOBILE LAYOUT (CENTERED STEPPER + ORIGINAL STRUCTURE) ----------------
//   return (
//     <View style={styles.wrap}>
//       <ScreenHeader
//         title="Checkout"
//         onBack={() => (step > 0 ? setStep(step - 1) : router.back())}
//       />

//       {renderMobileStepper()}

//       <ScrollView
//         contentContainerStyle={{ padding: spacing.lg, paddingBottom: 140 }}
//         showsVerticalScrollIndicator={false}
//       >
//         {step === 0 && renderAddressStep()}
//         {step === 1 && renderSummaryStep()}
//         {step === 2 && renderPaymentStep()}
//       </ScrollView>

//       <View
//         style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}
//       >
//         <View>
//           <Text style={styles.footerLabel}>Payable</Text>
//           <Text style={styles.footerTotal}>{rupee(totals.total)}</Text>
//         </View>
//         <Button
//           title={
//             step < 2
//               ? "Continue"
//               : payment === "razorpay"
//                 ? "Pay with UPI"
//                 : "Place Order"
//           }
//           onPress={next}
//           loading={placing}
//           fullWidth={false}
//           style={{ flex: 1, marginLeft: spacing.lg }}
//           icon={step < 2 ? "arrow-right" : "check"}
//           testID="checkout-next"
//         />
//       </View>
//     </View>
//   );
// }

// function Row({
//   label,
//   value,
//   green,
//   bold,
// }: {
//   label: string;
//   value: string;
//   green?: boolean;
//   bold?: boolean;
// }) {
//   return (
//     <View style={styles.row}>
//       <Text
//         style={[
//           styles.rowLabel,
//           bold && {
//             fontFamily: font.bold,
//             color: colors.onSurface,
//             fontSize: fontSize.lg,
//           },
//         ]}
//       >
//         {label}
//       </Text>
//       <Text
//         style={[
//           styles.rowValue,
//           green && { color: colors.success },
//           bold && { fontFamily: font.extrabold, fontSize: fontSize.lg },
//         ]}
//       >
//         {value}
//       </Text>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   wrap: { flex: 1, backgroundColor: colors.surface },
//  stepper: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: spacing.lg,
//     paddingVertical: spacing.md,
//     backgroundColor: colors.card,
//     borderBottomWidth: StyleSheet.hairlineWidth,
//     borderBottomColor: colors.border,
//   },
//   mobileStepGroup: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//  mobileStepUnit: {
//     flexDirection: "row",
//     alignItems: "center",
//     flexShrink: 0,
//   },
//   mobileStepLine: {
//     flex: 1,
//     minWidth: 16,
//     maxWidth: 44,
//     height: 2,
//     borderRadius: 1,
//     backgroundColor: colors.border,
//     marginHorizontal: spacing.sm,
//   },
//   stepDot: {
//     width: 24,
//     height: 24,
//     borderRadius: 12,
//     borderWidth: 1.5,
//     borderColor: colors.border,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   stepDotActive: { backgroundColor: colors.brand, borderColor: colors.brand },
//   stepNum: {
//     fontFamily: font.bold,
//     fontSize: fontSize.xs,
//     color: colors.muted,
//   },
//   stepLabel: {
//     fontFamily: font.medium,
//     fontSize: fontSize.xs + 1,
//     color: colors.muted,
//     marginLeft: spacing.xs + 2,
//   },
//   stepLine: {
//     flex: 1,
//     height: 2,
//     backgroundColor: colors.border,
//     marginHorizontal: spacing.sm,
//   },
//   stepLineActive: { backgroundColor: colors.brand },
//   sectionTitle: {
//     fontFamily: font.bold,
//     fontSize: fontSize.lg,
//     color: colors.onSurface,
//     marginBottom: spacing.md,
//   },
//   rowBetween: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   link: { fontFamily: font.bold, fontSize: fontSize.sm, color: colors.brand },
//   addAddr: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: spacing.sm,
//     backgroundColor: colors.card,
//     borderRadius: radius.md,
//     borderWidth: 1,
//     borderColor: colors.border,
//     borderStyle: "dashed",
//     padding: spacing.lg,
//   },
//   addAddrText: {
//     fontFamily: font.semibold,
//     fontSize: fontSize.base,
//     color: colors.brand,
//   },
//   addrCard: {
//     flexDirection: "row",
//     gap: spacing.md,
//     backgroundColor: colors.card,
//     borderRadius: radius.md,
//     borderWidth: 1.5,
//     borderColor: colors.border,
//     padding: spacing.lg,
//     marginBottom: spacing.md,
//   },
//   addrCardActive: {
//     borderColor: colors.brand,
//     backgroundColor: colors.brandSoft + "55",
//   },
//   addrName: {
//     fontFamily: font.bold,
//     fontSize: fontSize.base,
//     color: colors.onSurface,
//   },
//   addrText: {
//     fontFamily: font.regular,
//     fontSize: fontSize.sm,
//     color: colors.onSurfaceMuted,
//     marginTop: 2,
//   },
//   itemRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: spacing.md,
//     marginBottom: spacing.md,
//   },
//   itemImg: {
//     width: 52,
//     height: 52,
//     borderRadius: radius.sm,
//     backgroundColor: colors.surfaceTertiary,
//   },
//   itemName: {
//     fontFamily: font.bold,
//     fontSize: fontSize.base,
//     color: colors.onSurface,
//   },
//   itemMeta: {
//     fontFamily: font.regular,
//     fontSize: fontSize.sm,
//     color: colors.muted,
//     marginTop: 2,
//   },
//   itemPrice: {
//     fontFamily: font.bold,
//     fontSize: fontSize.base,
//     color: colors.onSurface,
//   },
//   bill: {
//     backgroundColor: colors.card,
//     borderRadius: radius.md,
//     borderWidth: 1,
//     borderColor: colors.border,
//     padding: spacing.lg,
//     marginTop: spacing.sm,
//   },
//   row: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: spacing.sm,
//   },
//   rowLabel: {
//     fontFamily: font.regular,
//     fontSize: fontSize.base,
//     color: colors.onSurfaceMuted,
//   },
//   rowValue: {
//     fontFamily: font.semibold,
//     fontSize: fontSize.base,
//     color: colors.onSurface,
//   },
//   billDivider: {
//     height: StyleSheet.hairlineWidth,
//     backgroundColor: colors.border,
//     marginVertical: spacing.sm,
//   },
//   couponPrompt: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: spacing.sm,
//     marginTop: spacing.md,
//     padding: spacing.md,
//     backgroundColor: colors.brandSoft,
//     borderRadius: radius.sm,
//   },
//   couponPromptText: {
//     fontFamily: font.semibold,
//     fontSize: fontSize.sm,
//     color: colors.brand,
//   },
//   payOption: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: spacing.md,
//     backgroundColor: colors.card,
//     borderRadius: radius.md,
//     borderWidth: 1.5,
//     borderColor: colors.border,
//     padding: spacing.lg,
//     marginBottom: spacing.md,
//   },
//   payActive: {
//     borderColor: colors.brand,
//     backgroundColor: colors.brandSoft + "55",
//   },
//   payDisabled: { opacity: 0.6 },
//   payIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: colors.brandSoft,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   payTitle: {
//     fontFamily: font.bold,
//     fontSize: fontSize.base,
//     color: colors.onSurface,
//   },
//   paySub: {
//     fontFamily: font.regular,
//     fontSize: fontSize.sm,
//     color: colors.muted,
//     marginTop: 2,
//   },
//   secureNote: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: spacing.sm,
//     marginTop: spacing.sm,
//   },
//   secureText: {
//     fontFamily: font.regular,
//     fontSize: fontSize.sm,
//     color: colors.onSurfaceMuted,
//   },
//   footer: {
//     position: "absolute",
//     bottom: 0,
//     left: 0,
//     right: 0,
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: colors.card,
//     borderTopWidth: 1,
//     borderTopColor: colors.border,
//     paddingHorizontal: spacing.lg,
//     paddingTop: spacing.md,
//   },
//   footerLabel: {
//     fontFamily: font.regular,
//     fontSize: fontSize.xs,
//     color: colors.muted,
//   },
//   footerTotal: {
//     fontFamily: font.extrabold,
//     fontSize: fontSize.xl,
//     color: colors.onSurface,
//   },
// });

// const webStyles = StyleSheet.create({
//   wrap: {
//     backgroundColor: colors.surface,
//   },
//   stepperBar: {
//     backgroundColor: colors.card,
//     borderBottomWidth: 1,
//     borderBottomColor: colors.border,
//     paddingVertical: spacing.md,
//     paddingHorizontal: spacing.xl,
//   },
//   stepperContainer: {
//     maxWidth: 1140,
//     width: "100%",
//     alignSelf: "center",
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   stepItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     flex: 1,
//   },
//   stepBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   stepDotWeb: {
//     width: 28,
//     height: 28,
//     borderRadius: 14,
//   },
//   stepLabelWeb: {
//     fontSize: fontSize.base,
//     marginLeft: spacing.sm,
//   },
//   stepLineWeb: {
//     marginHorizontal: spacing.md,
//   },
//   scrollBody: {
//     paddingVertical: spacing.xl,
//     paddingHorizontal: spacing.xl,
//     paddingBottom: spacing.xl * 2,
//   },
//   twoCol: {
//     maxWidth: 1140,
//     width: "100%",
//     alignSelf: "center",
//     flexDirection: "row",
//     alignItems: "flex-start",
//     gap: spacing.xl,
//   },
//   leftCol: {
//     flex: 1.7,
//     minWidth: 0,
//   },
//   rightCol: {
//     flex: 1,
//     minWidth: 320,
//     maxWidth: 400,
//     ...(Platform.OS === "web"
//       ? ({ position: "sticky", top: spacing.lg } as any)
//       : {}),
//   },
//   cardPanel: {
//     backgroundColor: colors.card,
//     borderRadius: radius.lg,
//     borderWidth: 1,
//     borderColor: colors.border,
//     padding: spacing.xl,
//   },
//   panelTitle: {
//     fontFamily: font.bold,
//     fontSize: fontSize.xl,
//     color: colors.onSurface,
//   },
//   panelSub: {
//     fontFamily: font.regular,
//     fontSize: fontSize.sm,
//     color: colors.onSurfaceMuted,
//     marginTop: 4,
//     marginBottom: spacing.lg,
//   },
//   addBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     paddingHorizontal: spacing.md,
//     paddingVertical: spacing.xs + 2,
//     borderRadius: radius.full,
//     backgroundColor: colors.brandSoft,
//   },
//   addAddrWeb: {
//     paddingVertical: spacing.xl,
//     justifyContent: "center",
//   },
//   addrGrid: {
//     gap: spacing.md,
//   },
//   addrCardWeb: {
//     padding: spacing.lg,
//     marginBottom: 0,
//     borderRadius: radius.lg,
//   },
//   addrCardActiveWeb: {
//     backgroundColor: colors.brandSoft + "40",
//   },
//   addrHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: spacing.sm,
//     marginBottom: 4,
//   },
//   badge: {
//     backgroundColor: colors.surfaceTertiary,
//     paddingHorizontal: spacing.sm,
//     paddingVertical: 2,
//     borderRadius: radius.full,
//   },
//   badgeActive: {
//     backgroundColor: colors.brand + "1A",
//   },
//   badgeText: {
//     fontFamily: font.semibold,
//     fontSize: fontSize.xs,
//     color: colors.onSurfaceMuted,
//   },
//   badgeTextActive: {
//     color: colors.brand,
//     fontFamily: font.bold,
//   },
//   itemRowWeb: {
//     paddingVertical: spacing.md,
//     marginBottom: 0,
//     borderBottomWidth: StyleSheet.hairlineWidth,
//     borderBottomColor: colors.border,
//   },
//   itemImgWeb: {
//     width: 64,
//     height: 64,
//     borderRadius: radius.md,
//   },
//   couponPromptWeb: {
//     marginTop: spacing.lg,
//     padding: spacing.md,
//     borderRadius: radius.md,
//   },
//   payOptionWeb: {
//     padding: spacing.lg,
//     borderRadius: radius.lg,
//   },
//   sidebarCard: {
//     backgroundColor: colors.card,
//     borderRadius: radius.lg,
//     borderWidth: 1,
//     borderColor: colors.border,
//     padding: spacing.xl,
//   },
//   sidebarTitle: {
//     fontFamily: font.bold,
//     fontSize: fontSize.lg,
//     color: colors.onSurface,
//     marginBottom: spacing.md,
//   },
//   sidebarBill: {
//     paddingTop: 2,
//   },
//   deliverBox: {
//     marginTop: spacing.lg,
//     padding: spacing.md,
//     borderRadius: radius.md,
//     backgroundColor: colors.surface,
//     borderWidth: 1,
//     borderColor: colors.border,
//   },
//   deliverHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     marginBottom: 4,
//   },
//   deliverLabel: {
//     fontFamily: font.bold,
//     fontSize: fontSize.xs,
//     color: colors.brand,
//     textTransform: "uppercase",
//   },
//   deliverName: {
//     fontFamily: font.bold,
//     fontSize: fontSize.sm,
//     color: colors.onSurface,
//   },
//   deliverAddr: {
//     fontFamily: font.regular,
//     fontSize: fontSize.xs,
//     color: colors.onSurfaceMuted,
//     marginTop: 2,
//     lineHeight: 17,
//   },
//   sidebarTrust: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     gap: 6,
//     marginTop: spacing.md,
//   },
//   sidebarTrustText: {
//     fontFamily: font.regular,
//     fontSize: fontSize.xs,
//     color: colors.onSurfaceMuted,
//   },
// });



import { View, Text, StyleSheet, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, font, fontSize, radius, shadow, spacing, rupee } from '@/src/theme';
import { useCart } from '@/src/context/CartContext';
import { Button } from '@/src/components/Button';
import Footer from './(tabs)/footer';

const MAX_CONTENT_W = 1040;

export default function Checkout() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const isDesktop = windowWidth >= 768;

  const { items, totals } = useCart();

  return (
    <View style={styles.wrap}>
      {/* Top Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.headerInner}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backBtn}
            hitSlop={8}
            testID="checkout-back"
          >
            <Feather name="arrow-left" size={20} color={colors.onSurface} />
          </Pressable>
          <Text style={styles.title}>Checkout</Text>
          <View style={{ width: 36 }} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.container, isDesktop && styles.containerDesktop]}>
          {/* Main Coming Soon Gate Card */}
          <View style={[styles.mainCol, isDesktop && styles.mainColDesktop]}>
            <View style={styles.comingSoonCard}>
              <View style={styles.badge}>
                <Feather name="clock" size={14} color={colors.brand} />
                <Text style={styles.badgeText}>COMING SOON</Text>
              </View>

              <View style={styles.iconWrap}>
                <Feather name="shopping-bag" size={32} color={colors.brand} />
              </View>

              <Text style={styles.cardTitle}>Online Checkout Coming Soon</Text>
              <Text style={styles.cardSubtitle}>
                Direct online ordering and payments are currently being rolled out. Purchases are
                temporarily paused while we complete final checks.
              </Text>

              <View style={styles.noticeBox}>
                <Feather name="info" size={16} color={colors.brand} />
                <Text style={styles.noticeText}>
                  Your cart items are safe. You can head back to review your cart or continue
                  browsing products.
                </Text>
              </View>

              <View style={[styles.actionRow, isDesktop && styles.actionRowDesktop]}>
                <Button
                  title="Back to Cart"
                  variant="secondary"
                  fullWidth={!isDesktop}
                  onPress={() => router.push('/(tabs)/cart')}
                  style={isDesktop ? { flex: 1 } : undefined}
                  testID="checkout-back-to-cart"
                />
                <Button
                  title="Continue Shopping"
                  fullWidth={!isDesktop}
                  disabled
                  onPress={() => {}}
                  style={isDesktop ? { flex: 1 } : undefined}
                  testID="checkout-purchase-disabled"
                />
              </View>
            </View>
          </View>

          {/* Right Summary Card (Disabled Purchase) */}
          <View style={[styles.sideCol, isDesktop && styles.sideColDesktop]}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Order Summary</Text>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Items ({totals.item_count})</Text>
                <Text style={styles.summaryValue}>{rupee(totals.subtotal)}</Text>
              </View>

              {totals.coupon_discount > 0 && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Coupon Discount</Text>
                  <Text style={[styles.summaryValue, { color: colors.success }]}>
                    - {rupee(totals.coupon_discount)}
                  </Text>
                </View>
              )}

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Shipping</Text>
                <Text
                  style={[
                    styles.summaryValue,
                    totals.shipping === 0 && { color: colors.success },
                  ]}
                >
                  {totals.shipping === 0 ? 'FREE' : rupee(totals.shipping)}
                </Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total Payable</Text>
                <Text style={styles.totalValue}>{rupee(totals.total)}</Text>
              </View>

              <Pressable
                disabled
                style={styles.disabledPayBtn}
                testID="checkout-coming-soon-cta"
              >
                <Feather name="lock" size={15} color={colors.muted} />
                <Text style={styles.disabledPayText}>Checkout Coming Soon</Text>
              </Pressable>

              {items.length > 0 && (
                <Text style={styles.itemNote}>
                  {items.length} product{items.length > 1 ? 's' : ''} reserved in your bag
                </Text>
              )}
            </View>
          </View>
        </View>

        <View
          style={[
            styles.footerWrap,
            {
              paddingHorizontal: isDesktop ? spacing.lg : spacing.xs,
              paddingBottom: isDesktop ? spacing.xl : Math.max(insets.bottom, 20),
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
    backgroundColor: '#F3F4F6',
  },
  header: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  headerInner: {
    width: '100%',
    maxWidth: MAX_CONTENT_W,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: font.extrabold,
    fontSize: fontSize['2xl'],
    color: colors.onSurface,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: spacing.lg,
  },
  container: {
    width: '100%',
    maxWidth: MAX_CONTENT_W,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  containerDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xl,
  },
  mainCol: {
    width: '100%',
  },
  mainColDesktop: {
    flex: 1,
  },
  sideCol: {
    width: '100%',
    marginTop: spacing.lg,
  },
  sideColDesktop: {
    width: 340,
    marginTop: 0,
  },
  comingSoonCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: spacing.xl,
    alignItems: 'center',
    ...shadow.soft,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.brandSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: spacing.md,
  },
  badgeText: {
    fontFamily: font.bold,
    fontSize: fontSize.xs,
    color: colors.brand,
    letterSpacing: 0.6,
  },
  iconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontFamily: font.extrabold,
    fontSize: fontSize['2xl'],
    color: colors.onSurface,
    textAlign: 'center',
  },
  cardSubtitle: {
    fontFamily: font.regular,
    fontSize: fontSize.base,
    color: colors.muted,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 22,
    maxWidth: 480,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.brandSoft,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginTop: spacing.lg,
    width: '100%',
  },
  noticeText: {
    flex: 1,
    fontFamily: font.medium,
    fontSize: fontSize.sm,
    color: colors.brand,
    lineHeight: 20,
  },
  actionRow: {
    width: '100%',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  actionRowDesktop: {
    flexDirection: 'row',
  },
  summaryCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: spacing.lg,
    ...shadow.soft,
  },
  summaryTitle: {
    fontFamily: font.bold,
    fontSize: fontSize.lg,
    color: colors.onSurface,
    marginBottom: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  summaryLabel: {
    fontFamily: font.regular,
    fontSize: fontSize.base,
    color: colors.onSurfaceMuted,
  },
  summaryValue: {
    fontFamily: font.semibold,
    fontSize: fontSize.base,
    color: colors.onSurface,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  totalLabel: {
    fontFamily: font.bold,
    fontSize: fontSize.lg,
    color: colors.onSurface,
  },
  totalValue: {
    fontFamily: font.extrabold,
    fontSize: fontSize.lg,
    color: colors.onSurface,
  },
  disabledPayBtn: {
    marginTop: spacing.lg,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  disabledPayText: {
    fontFamily: font.bold,
    fontSize: fontSize.sm,
    color: colors.muted,
  },
  itemNote: {
    fontFamily: font.regular,
    fontSize: fontSize.xs,
    color: colors.muted,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  footerWrap: {
    marginTop: spacing.xxl,
  },
});