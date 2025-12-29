import { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as storage from "@/lib/storage";
import { generateId } from "@/lib/storage";
import { calculateTripCost, formatCurrency, formatDistance, getTodayString } from "@/lib/trip-helpers";
import type { Trip, TripInput, Sale, Customer } from "@/shared/types";
import * as Haptics from "expo-haptics";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function TripsScreen() {
  const colors = useColors();
  const router = useRouter();
  const params = useLocalSearchParams();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [formData, setFormData] = useState<TripInput & { note?: string }>({
    saleId: "",
    customerId: "",
    date: getTodayString(),
    distance: 0,
    fuelRate: 5,
    note: "",
  });
  const [calculatedCost, setCalculatedCost] = useState(0);

  // Handle GPS route data from params
  useEffect(() => {
    if (params.saleId && params.customerId && params.distance && params.route) {
      const routeData = JSON.parse(params.route as string);
      setFormData({
        saleId: params.saleId as string,
        customerId: params.customerId as string,
        date: getTodayString(),
        distance: parseFloat(params.distance as string),
        fuelRate: formData.fuelRate,
        note: "",
      });
      setCalculatedCost(calculateTripCost(parseFloat(params.distance as string), formData.fuelRate));
      setModalVisible(true);
      // Store route data temporarily
      (window as any).__tempRouteData = routeData;
    }
  }, [params, formData.fuelRate]);

  // Load data
  const loadData = async () => {
    try {
      const [tripsData, salesData, customersData, settings] = await Promise.all([
        storage.getTrips(),
        storage.getSales(),
        storage.getCustomers(),
        storage.getSettings(),
      ]);
      setTrips(tripsData.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      setSales(salesData);
      setCustomers(customersData);
      setFormData((prev) => ({ ...prev, fuelRate: settings.defaultFuelRate }));
    } catch (error) {
      console.error("Error loading data:", error);
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถโหลดข้อมูลได้");
    } finally {
      setLoading(false);
    }
  };

  // Reload when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  // Calculate cost when distance or fuel rate changes
  useCallback(() => {
    const cost = calculateTripCost(formData.distance, formData.fuelRate);
    setCalculatedCost(cost);
  }, [formData.distance, formData.fuelRate]);

  // Open add modal
  const handleAdd = async () => {
    if (sales.length === 0) {
      Alert.alert("ไม่มีข้อมูล Sale", "กรุณาเพิ่ม Sale ก่อนบันทึกการเดินทาง");
      return;
    }
    if (customers.length === 0) {
      Alert.alert("ไม่มีข้อมูลลูกค้า", "กรุณาเพิ่มลูกค้าก่อนบันทึกการเดินทาง");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingTrip(null);
    const settings = await storage.getSettings();
    setFormData({
      saleId: sales[0].id,
      customerId: customers[0].id,
      date: getTodayString(),
      distance: 0,
      fuelRate: settings.defaultFuelRate,
      note: "",
    });
    setCalculatedCost(0);
    setModalVisible(true);
  };

  // Open edit modal
  const handleEdit = (trip: Trip) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingTrip(trip);
    setFormData({
      saleId: trip.saleId,
      customerId: trip.customerId,
      date: trip.date,
      distance: trip.distance,
      fuelRate: trip.fuelRate,
      note: trip.note || "",
    });
    setCalculatedCost(trip.cost);
    setModalVisible(true);
  };

  // Save trip
  const handleSave = async () => {
    if (!formData.saleId) {
      Alert.alert("กรุณากรอกข้อมูล", "กรุณาเลือก Sale");
      return;
    }
    if (!formData.customerId) {
      Alert.alert("กรุณากรอกข้อมูล", "กรุณาเลือกลูกค้า");
      return;
    }
    if (formData.distance <= 0) {
      Alert.alert("กรุณากรอกข้อมูล", "กรุณากรอกระยะทางที่ถูกต้อง");
      return;
    }
    if (formData.fuelRate <= 0) {
      Alert.alert("กรุณากรอกข้อมูล", "กรุณากรอกเรทน้ำมันที่ถูกต้อง");
      return;
    }

    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      const cost = calculateTripCost(formData.distance, formData.fuelRate);

      // Get route data if available
      const routeData = (window as any).__tempRouteData || null;
      if (routeData) {
        delete (window as any).__tempRouteData;
      }

      if (editingTrip) {
        // Update existing trip
        await storage.updateTrip(editingTrip.id, {
          saleId: formData.saleId,
          customerId: formData.customerId,
          date: formData.date,
          distance: formData.distance,
          fuelRate: formData.fuelRate,
          cost,
          note: formData.note?.trim() || undefined,
          route: routeData || editingTrip.route,
        });
      } else {
        // Add new trip
        const newTrip: Trip = {
          id: generateId(),
          saleId: formData.saleId,
          customerId: formData.customerId,
          date: formData.date,
          distance: formData.distance,
          fuelRate: formData.fuelRate,
          cost,
          note: formData.note?.trim() || undefined,
          route: routeData || undefined,
          createdAt: new Date().toISOString(),
        };
        await storage.addTrip(newTrip);
      }

      setModalVisible(false);
      loadData();
    } catch (error) {
      console.error("Error saving trip:", error);
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    }
  };

  // Delete trip
  const handleDelete = (trip: Trip) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("ยืนยันการลบ", "คุณต้องการลบการเดินทางนี้ใช่หรือไม่?", [
      { text: "ยกเลิก", style: "cancel" },
      {
        text: "ลบ",
        style: "destructive",
        onPress: async () => {
          try {
            await storage.deleteTrip(trip.id);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            loadData();
          } catch (error) {
            console.error("Error deleting trip:", error);
            Alert.alert("ข้อผิดพลาด", "ไม่สามารถลบข้อมูลได้");
          }
        },
      },
    ]);
  };

  // Get sale name
  const getSaleName = (saleId: string) => {
    const sale = sales.find((s) => s.id === saleId);
    return sale?.name || "ไม่ระบุ";
  };

  // Get customer name
  const getCustomerName = (customerId: string) => {
    const customer = customers.find((c) => c.id === customerId);
    return customer?.name || "ไม่ระบุ";
  };

  // Update calculated cost
  const updateDistance = (text: string) => {
    const distance = parseFloat(text) || 0;
    setFormData({ ...formData, distance });
    setCalculatedCost(calculateTripCost(distance, formData.fuelRate));
  };

  const updateFuelRate = (text: string) => {
    const fuelRate = parseFloat(text) || 0;
    setFormData({ ...formData, fuelRate });
    setCalculatedCost(calculateTripCost(formData.distance, fuelRate));
  };

  // Render trip item
  const renderTripItem = ({ item }: { item: Trip }) => (
    <TouchableOpacity
      onPress={() => handleEdit(item)}
      activeOpacity={0.7}
      className="bg-surface rounded-xl p-4 mb-3 border border-border"
    >
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground">{item.date}</Text>
          <Text className="text-sm text-muted mt-1">
            Sale: {getSaleName(item.saleId)}
          </Text>
          <Text className="text-sm text-muted">
            ลูกค้า: {getCustomerName(item.customerId)}
          </Text>
          <Text className="text-sm text-muted mt-1">
            {formatDistance(item.distance)} • {item.fuelRate} บาท/กม.
          </Text>
          {item.note && (
            <Text className="text-sm text-muted mt-1" numberOfLines={2}>
              หมายเหตุ: {item.note}
            </Text>
          )}
        </View>
        <View className="ml-3 items-end gap-2">
          <Text className="text-lg font-bold text-primary">{formatCurrency(item.cost)}</Text>
          {item.route && item.route.length > 0 && (
            <TouchableOpacity
              onPress={() => router.push({ pathname: "/map-view", params: { tripId: item.id } })}
              activeOpacity={0.6}
              className="bg-primary/10 rounded-lg p-2"
            >
              <IconSymbol name="map.fill" size={20} color={colors.primary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => handleDelete(item)}
            activeOpacity={0.6}
            className="p-2"
          >
            <IconSymbol name="trash" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <ScreenContainer className="justify-center items-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      {/* Header */}
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-2xl font-bold text-foreground">การเดินทาง</Text>
        <TouchableOpacity
          onPress={handleAdd}
          activeOpacity={0.8}
          className="bg-primary rounded-full p-2"
        >
          <IconSymbol name="plus.circle.fill" size={32} color={colors.background} />
        </TouchableOpacity>
      </View>

      {/* Trips List */}
      {trips.length === 0 ? (
        <View className="flex-1 justify-center items-center">
          <Text className="text-muted text-center mb-4">ยังไม่มีข้อมูลการเดินทาง</Text>
          <Text className="text-muted text-center">แตะปุ่ม + เพื่อบันทึกการเดินทางใหม่</Text>
        </View>
      ) : (
        <FlatList
          data={trips}
          keyExtractor={(item) => item.id}
          renderItem={renderTripItem}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Add/Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-end" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <View
            className="bg-background rounded-t-3xl p-6"
            style={{ maxHeight: "85%", borderTopColor: colors.border, borderTopWidth: 1 }}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Modal Header */}
              <View className="flex-row justify-between items-center mb-6">
                <Text className="text-xl font-bold text-foreground">
                  {editingTrip ? "แก้ไขการเดินทาง" : "บันทึกการเดินทางใหม่"}
                </Text>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  activeOpacity={0.6}
                >
                  <IconSymbol name="xmark" size={24} color={colors.muted} />
                </TouchableOpacity>
              </View>

              {/* Form */}
              <View className="gap-4">
                {/* Sale Picker */}
                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">
                    Sale <Text className="text-error">*</Text>
                  </Text>
                  <View className="bg-surface border border-border rounded-xl px-4 py-3">
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View className="flex-row gap-2">
                        {sales.map((sale) => (
                          <TouchableOpacity
                            key={sale.id}
                            onPress={() => setFormData({ ...formData, saleId: sale.id })}
                            activeOpacity={0.7}
                            className={`px-4 py-2 rounded-lg ${
                              formData.saleId === sale.id ? "bg-primary" : "bg-background"
                            }`}
                            style={{
                              borderWidth: 1,
                              borderColor: formData.saleId === sale.id ? colors.primary : colors.border,
                            }}
                          >
                            <Text
                              className={`font-medium ${
                                formData.saleId === sale.id ? "text-background" : "text-foreground"
                              }`}
                            >
                              {sale.name}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </ScrollView>
                  </View>
                </View>

                {/* Customer Picker */}
                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">
                    ลูกค้า <Text className="text-error">*</Text>
                  </Text>
                  <View className="bg-surface border border-border rounded-xl px-4 py-3">
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View className="flex-row gap-2">
                        {customers.map((customer) => (
                          <TouchableOpacity
                            key={customer.id}
                            onPress={() => setFormData({ ...formData, customerId: customer.id })}
                            activeOpacity={0.7}
                            className={`px-4 py-2 rounded-lg ${
                              formData.customerId === customer.id ? "bg-primary" : "bg-background"
                            }`}
                            style={{
                              borderWidth: 1,
                              borderColor: formData.customerId === customer.id ? colors.primary : colors.border,
                            }}
                          >
                            <Text
                              className={`font-medium ${
                                formData.customerId === customer.id ? "text-background" : "text-foreground"
                              }`}
                            >
                              {customer.name}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </ScrollView>
                  </View>
                </View>

                {/* Date */}
                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">
                    วันที่ <Text className="text-error">*</Text>
                  </Text>
                  <TextInput
                    value={formData.date}
                    onChangeText={(text) => setFormData({ ...formData, date: text })}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={colors.muted}
                    className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground"
                    style={{ color: colors.foreground }}
                  />
                </View>

                {/* Distance */}
                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">
                    ระยะทาง (กม.) <Text className="text-error">*</Text>
                  </Text>
                  <TextInput
                    value={formData.distance.toString()}
                    onChangeText={updateDistance}
                    placeholder="0"
                    placeholderTextColor={colors.muted}
                    keyboardType="decimal-pad"
                    className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground"
                    style={{ color: colors.foreground }}
                  />
                </View>

                {/* Fuel Rate */}
                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">
                    เรทน้ำมัน (บาท/กม.) <Text className="text-error">*</Text>
                  </Text>
                  <TextInput
                    value={formData.fuelRate.toString()}
                    onChangeText={updateFuelRate}
                    placeholder="0"
                    placeholderTextColor={colors.muted}
                    keyboardType="decimal-pad"
                    className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground"
                    style={{ color: colors.foreground }}
                  />
                </View>

                {/* Calculated Cost */}
                <View className="bg-primary/10 rounded-xl p-4 border border-primary">
                  <Text className="text-sm font-medium text-foreground mb-1">ค่าเดินทาง</Text>
                  <Text className="text-2xl font-bold text-primary">
                    {formatCurrency(calculatedCost)}
                  </Text>
                  <Text className="text-xs text-muted mt-1">
                    = {formData.distance} กม. × {formData.fuelRate} บาท/กม.
                  </Text>
                </View>

                {/* Note */}
                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">หมายเหตุ</Text>
                  <TextInput
                    value={formData.note}
                    onChangeText={(text) => setFormData({ ...formData, note: text })}
                    placeholder="หมายเหตุเพิ่มเติม (ถ้ามี)"
                    placeholderTextColor={colors.muted}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                    className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground"
                    style={{ color: colors.foreground, minHeight: 80 }}
                  />
                </View>
              </View>

              {/* GPS Tracking Button */}
              {!editingTrip && formData.saleId && formData.customerId && (
                <TouchableOpacity
                  onPress={() => {
                    setModalVisible(false);
                    router.push({
                      pathname: "/gps-tracking",
                      params: {
                        saleId: formData.saleId,
                        customerId: formData.customerId,
                      },
                    });
                  }}
                  activeOpacity={0.8}
                  className="bg-success/10 border border-success rounded-xl py-4 items-center mt-4"
                >
                  <View className="flex-row items-center gap-2">
                    <IconSymbol name="location.fill" size={24} color={colors.success} />
                    <Text className="text-success font-semibold text-base">
                      บันทึกเส้นทางด้วย GPS
                    </Text>
                  </View>
                </TouchableOpacity>
              )}

              {/* Buttons */}
              <View className="flex-row gap-3 mt-6">
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  activeOpacity={0.7}
                  className="flex-1 bg-surface border border-border rounded-xl py-3 items-center"
                >
                  <Text className="text-foreground font-semibold">ยกเลิก</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSave}
                  activeOpacity={0.8}
                  className="flex-1 bg-primary rounded-xl py-3 items-center"
                >
                  <Text className="text-background font-semibold">บันทึก</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
