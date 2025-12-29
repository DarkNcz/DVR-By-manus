import { useState, useEffect, useCallback } from "react";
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
import type { Customer, CustomerInput } from "@/shared/types";
import * as Haptics from "expo-haptics";
import { useFocusEffect } from "@react-navigation/native";

export default function CustomersScreen() {
  const colors = useColors();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState<CustomerInput>({
    name: "",
    address: "",
    phone: "",
    email: "",
  });

  // Load customers data
  const loadCustomers = async () => {
    try {
      const data = await storage.getCustomers();
      setCustomers(data.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    } catch (error) {
      console.error("Error loading customers:", error);
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถโหลดข้อมูลลูกค้าได้");
    } finally {
      setLoading(false);
    }
  };

  // Reload when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadCustomers();
    }, [])
  );

  // Open add modal
  const handleAdd = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingCustomer(null);
    setFormData({ name: "", address: "", phone: "", email: "" });
    setModalVisible(true);
  };

  // Open edit modal
  const handleEdit = (customer: Customer) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      address: customer.address,
      phone: customer.phone || "",
      email: customer.email || "",
    });
    setModalVisible(true);
  };

  // Save customer (add or update)
  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert("กรุณากรอกข้อมูล", "กรุณากรอกชื่อลูกค้า");
      return;
    }

    if (!formData.address.trim()) {
      Alert.alert("กรุณากรอกข้อมูล", "กรุณากรอกที่อยู่");
      return;
    }

    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      if (editingCustomer) {
        // Update existing customer
        await storage.updateCustomer(editingCustomer.id, {
          name: formData.name.trim(),
          address: formData.address.trim(),
          phone: formData.phone?.trim() || undefined,
          email: formData.email?.trim() || undefined,
        });
      } else {
        // Add new customer
        const newCustomer: Customer = {
          id: generateId(),
          name: formData.name.trim(),
          address: formData.address.trim(),
          phone: formData.phone?.trim() || undefined,
          email: formData.email?.trim() || undefined,
          createdAt: new Date().toISOString(),
        };
        await storage.addCustomer(newCustomer);
      }

      setModalVisible(false);
      loadCustomers();
    } catch (error) {
      console.error("Error saving customer:", error);
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    }
  };

  // Delete customer
  const handleDelete = (customer: Customer) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("ยืนยันการลบ", `คุณต้องการลบ ${customer.name} ใช่หรือไม่?`, [
      { text: "ยกเลิก", style: "cancel" },
      {
        text: "ลบ",
        style: "destructive",
        onPress: async () => {
          try {
            await storage.deleteCustomer(customer.id);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            loadCustomers();
          } catch (error) {
            console.error("Error deleting customer:", error);
            Alert.alert("ข้อผิดพลาด", "ไม่สามารถลบข้อมูลได้");
          }
        },
      },
    ]);
  };

  // Render customer item
  const renderCustomerItem = ({ item }: { item: Customer }) => (
    <TouchableOpacity
      onPress={() => handleEdit(item)}
      activeOpacity={0.7}
      className="bg-surface rounded-xl p-4 mb-3 border border-border"
    >
      <View className="flex-row justify-between items-start">
        <View className="flex-1">
          <Text className="text-lg font-semibold text-foreground mb-1">{item.name}</Text>
          <Text className="text-sm text-muted mb-1">📍 {item.address}</Text>
          {item.phone && <Text className="text-sm text-muted">📞 {item.phone}</Text>}
          {item.email && <Text className="text-sm text-muted">✉️ {item.email}</Text>}
        </View>
        <TouchableOpacity
          onPress={() => handleDelete(item)}
          activeOpacity={0.6}
          className="ml-3 p-2"
        >
          <IconSymbol name="trash" size={20} color={colors.error} />
        </TouchableOpacity>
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
        <Text className="text-2xl font-bold text-foreground">จัดการลูกค้า</Text>
        <TouchableOpacity
          onPress={handleAdd}
          activeOpacity={0.8}
          className="bg-primary rounded-full p-2"
        >
          <IconSymbol name="plus.circle.fill" size={32} color={colors.background} />
        </TouchableOpacity>
      </View>

      {/* Customers List */}
      {customers.length === 0 ? (
        <View className="flex-1 justify-center items-center">
          <Text className="text-muted text-center mb-4">ยังไม่มีข้อมูลลูกค้า</Text>
          <Text className="text-muted text-center">แตะปุ่ม + เพื่อเพิ่มลูกค้าใหม่</Text>
        </View>
      ) : (
        <FlatList
          data={customers}
          keyExtractor={(item) => item.id}
          renderItem={renderCustomerItem}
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
            style={{ maxHeight: "80%", borderTopColor: colors.border, borderTopWidth: 1 }}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Modal Header */}
              <View className="flex-row justify-between items-center mb-6">
                <Text className="text-xl font-bold text-foreground">
                  {editingCustomer ? "แก้ไขลูกค้า" : "เพิ่มลูกค้าใหม่"}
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
                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">
                    ชื่อลูกค้า <Text className="text-error">*</Text>
                  </Text>
                  <TextInput
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                    placeholder="กรอกชื่อลูกค้า"
                    placeholderTextColor={colors.muted}
                    className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground"
                    style={{ color: colors.foreground }}
                  />
                </View>

                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">
                    ที่อยู่ <Text className="text-error">*</Text>
                  </Text>
                  <TextInput
                    value={formData.address}
                    onChangeText={(text) => setFormData({ ...formData, address: text })}
                    placeholder="กรอกที่อยู่"
                    placeholderTextColor={colors.muted}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                    className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground"
                    style={{ color: colors.foreground, minHeight: 80 }}
                  />
                </View>

                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">เบอร์โทรศัพท์</Text>
                  <TextInput
                    value={formData.phone}
                    onChangeText={(text) => setFormData({ ...formData, phone: text })}
                    placeholder="กรอกเบอร์โทรศัพท์"
                    placeholderTextColor={colors.muted}
                    keyboardType="phone-pad"
                    className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground"
                    style={{ color: colors.foreground }}
                  />
                </View>

                <View>
                  <Text className="text-sm font-medium text-foreground mb-2">อีเมล</Text>
                  <TextInput
                    value={formData.email}
                    onChangeText={(text) => setFormData({ ...formData, email: text })}
                    placeholder="กรอกอีเมล"
                    placeholderTextColor={colors.muted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground"
                    style={{ color: colors.foreground }}
                  />
                </View>
              </View>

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
