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
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as storage from "@/lib/storage";
import { generateId } from "@/lib/storage";
import type { Sale, SaleInput } from "@/shared/types";
import * as Haptics from "expo-haptics";
import { useFocusEffect } from "@react-navigation/native";

export default function SalesScreen() {
  const colors = useColors();
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [formData, setFormData] = useState<SaleInput>({
    name: "",
    phone: "",
    email: "",
  });

  // Load sales data
  const loadSales = async () => {
    try {
      const data = await storage.getSales();
      setSales(data.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    } catch (error) {
      console.error("Error loading sales:", error);
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถโหลดข้อมูล Sale ได้");
    } finally {
      setLoading(false);
    }
  };

  // Reload when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadSales();
    }, [])
  );

  // Open add modal
  const handleAdd = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingSale(null);
    setFormData({ name: "", phone: "", email: "" });
    setModalVisible(true);
  };

  // Open edit modal
  const handleEdit = (sale: Sale) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingSale(sale);
    setFormData({
      name: sale.name,
      phone: sale.phone || "",
      email: sale.email || "",
    });
    setModalVisible(true);
  };

  // Save sale (add or update)
  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert("กรุณากรอกข้อมูล", "กรุณากรอกชื่อ Sale");
      return;
    }

    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      if (editingSale) {
        // Update existing sale
        await storage.updateSale(editingSale.id, {
          name: formData.name.trim(),
          phone: formData.phone?.trim() || undefined,
          email: formData.email?.trim() || undefined,
        });
      } else {
        // Add new sale
        const newSale: Sale = {
          id: generateId(),
          name: formData.name.trim(),
          phone: formData.phone?.trim() || undefined,
          email: formData.email?.trim() || undefined,
          createdAt: new Date().toISOString(),
        };
        await storage.addSale(newSale);
      }

      setModalVisible(false);
      loadSales();
    } catch (error) {
      console.error("Error saving sale:", error);
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    }
  };

  // Delete sale
  const handleDelete = (sale: Sale) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("ยืนยันการลบ", `คุณต้องการลบ ${sale.name} ใช่หรือไม่?`, [
      { text: "ยกเลิก", style: "cancel" },
      {
        text: "ลบ",
        style: "destructive",
        onPress: async () => {
          try {
            await storage.deleteSale(sale.id);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            loadSales();
          } catch (error) {
            console.error("Error deleting sale:", error);
            Alert.alert("ข้อผิดพลาด", "ไม่สามารถลบข้อมูลได้");
          }
        },
      },
    ]);
  };

  // Render sale item
  const renderSaleItem = ({ item }: { item: Sale }) => (
    <TouchableOpacity
      onPress={() => handleEdit(item)}
      activeOpacity={0.7}
      className="bg-surface rounded-xl p-4 mb-3 border border-border"
    >
      <View className="flex-row justify-between items-start">
        <View className="flex-1">
          <Text className="text-lg font-semibold text-foreground mb-1">{item.name}</Text>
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
        <Text className="text-2xl font-bold text-foreground">จัดการ Sale</Text>
        <TouchableOpacity
          onPress={handleAdd}
          activeOpacity={0.8}
          className="bg-primary rounded-full p-2"
        >
          <IconSymbol name="plus.circle.fill" size={32} color={colors.background} />
        </TouchableOpacity>
      </View>

      {/* Sales List */}
      {sales.length === 0 ? (
        <View className="flex-1 justify-center items-center">
          <Text className="text-muted text-center mb-4">ยังไม่มีข้อมูล Sale</Text>
          <Text className="text-muted text-center">แตะปุ่ม + เพื่อเพิ่ม Sale ใหม่</Text>
        </View>
      ) : (
        <FlatList
          data={sales}
          keyExtractor={(item) => item.id}
          renderItem={renderSaleItem}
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
            {/* Modal Header */}
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold text-foreground">
                {editingSale ? "แก้ไข Sale" : "เพิ่ม Sale ใหม่"}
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
                  ชื่อ Sale <Text className="text-error">*</Text>
                </Text>
                <TextInput
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                  placeholder="กรอกชื่อ Sale"
                  placeholderTextColor={colors.muted}
                  className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground"
                  style={{ color: colors.foreground }}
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
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
