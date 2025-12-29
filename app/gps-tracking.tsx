import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Alert, Platform } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { gpsTracker } from "@/lib/gps-tracker";
import type { GPSTrackerState } from "@/lib/gps-tracker";
import * as Haptics from "expo-haptics";

export default function GPSTrackingScreen() {
  const colors = useColors();
  const router = useRouter();
  const params = useLocalSearchParams<{ saleId: string; customerId: string }>();
  const [trackerState, setTrackerState] = useState<GPSTrackerState>(gpsTracker.getState());

  useEffect(() => {
    // Subscribe to tracker state changes
    const unsubscribe = gpsTracker.subscribe(setTrackerState);
    return unsubscribe;
  }, []);

  const handleStartTracking = async () => {
    try {
      if (Platform.OS === "web") {
        Alert.alert(
          "ไม่รองรับบนเว็บ",
          "GPS tracking ใช้งานได้เฉพาะบนมือถือเท่านั้น กรุณาเปิดแอปใน Expo Go"
        );
        return;
      }

      await gpsTracker.startTracking();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error("Error starting GPS tracking:", error);
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถเริ่มติดตาม GPS ได้ กรุณาเปิดใช้งาน Location");
    }
  };

  const handleStopTracking = () => {
    gpsTracker.stopTracking();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleSaveRoute = () => {
    if (trackerState.route.length < 2) {
      Alert.alert("ข้อมูลไม่เพียงพอ", "กรุณาบันทึกเส้นทางอย่างน้อย 2 จุด");
      return;
    }

    const distanceKm = trackerState.totalDistance / 1000;

    // Navigate back to trips screen with route data
    router.push({
      pathname: "/(tabs)/trips",
      params: {
        saleId: params.saleId,
        customerId: params.customerId,
        distance: distanceKm.toFixed(2),
        route: JSON.stringify(trackerState.route),
      },
    });
  };

  const handleCancel = () => {
    if (trackerState.isTracking) {
      Alert.alert("ยกเลิกการบันทึก", "คุณต้องการยกเลิกการบันทึกเส้นทางใช่หรือไม่?", [
        { text: "ไม่", style: "cancel" },
        {
          text: "ใช่",
          style: "destructive",
          onPress: () => {
            gpsTracker.reset();
            router.back();
          },
        },
      ]);
    } else {
      router.back();
    }
  };

  const distanceKm = trackerState.totalDistance / 1000;

  return (
    <ScreenContainer className="p-6">
      <View className="flex-1">
        {/* Header */}
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-2xl font-bold text-foreground">บันทึกเส้นทาง GPS</Text>
          <TouchableOpacity onPress={handleCancel} activeOpacity={0.6}>
            <IconSymbol name="xmark" size={28} color={colors.muted} />
          </TouchableOpacity>
        </View>

        {/* Status Card */}
        <View className="bg-surface rounded-2xl p-6 mb-6 border border-border">
          <View className="items-center mb-4">
            <View
              className={`w-24 h-24 rounded-full items-center justify-center ${
                trackerState.isTracking ? "bg-success/20" : "bg-muted/20"
              }`}
            >
              <IconSymbol
                name="location.fill"
                size={48}
                color={trackerState.isTracking ? colors.success : colors.muted}
              />
            </View>
          </View>

          <Text className="text-center text-lg font-semibold text-foreground mb-2">
            {trackerState.isTracking ? "กำลังบันทึก..." : "พร้อมบันทึก"}
          </Text>

          {/* Distance Display */}
          <View className="bg-primary/10 rounded-xl p-4 mb-4 border border-primary">
            <Text className="text-sm text-muted text-center mb-1">ระยะทางที่บันทึกได้</Text>
            <Text className="text-4xl font-bold text-primary text-center">
              {distanceKm.toFixed(2)}
            </Text>
            <Text className="text-sm text-muted text-center mt-1">กิโลเมตร</Text>
          </View>

          {/* Route Points */}
          <View className="flex-row justify-between mb-4">
            <View className="flex-1 items-center">
              <Text className="text-xs text-muted mb-1">จุดที่บันทึก</Text>
              <Text className="text-xl font-bold text-foreground">
                {trackerState.route.length}
              </Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-xs text-muted mb-1">สถานะ</Text>
              <View
                className={`px-3 py-1 rounded-full ${
                  trackerState.isTracking ? "bg-success" : "bg-muted"
                }`}
              >
                <Text className="text-xs font-semibold text-background">
                  {trackerState.isTracking ? "กำลังบันทึก" : "หยุด"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Instructions */}
        {!trackerState.isTracking && trackerState.route.length === 0 && (
          <View className="bg-primary/10 rounded-xl p-4 mb-6 border border-primary">
            <Text className="text-sm text-foreground text-center">
              💡 กดปุ่ม &apos;เริ่มบันทึก&apos; เพื่อเริ่มติดตามเส้นทาง{"\n"}
              ระบบจะบันทึกตำแหน่งทุก 5 วินาที หรือเมื่อเคลื่อนที่ 10 เมตร
            </Text>
          </View>
        )}

        {/* Action Buttons */}
        <View className="gap-3 mt-auto">
          {!trackerState.isTracking ? (
            <>
              {trackerState.route.length > 0 && (
                <TouchableOpacity
                  onPress={handleSaveRoute}
                  activeOpacity={0.8}
                  className="bg-primary rounded-xl py-4 items-center"
                >
                  <Text className="text-background font-semibold text-lg">
                    บันทึกเส้นทาง ({distanceKm.toFixed(2)} กม.)
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={handleStartTracking}
                activeOpacity={0.8}
                className="bg-success rounded-xl py-4 items-center"
              >
                <View className="flex-row items-center gap-2">
                  <IconSymbol name="location.fill" size={24} color={colors.background} />
                  <Text className="text-background font-semibold text-lg">
                    {trackerState.route.length > 0 ? "เริ่มบันทึกต่อ" : "เริ่มบันทึก"}
                  </Text>
                </View>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              onPress={handleStopTracking}
              activeOpacity={0.8}
              className="bg-error rounded-xl py-4 items-center"
            >
              <View className="flex-row items-center gap-2">
                <IconSymbol name="pause.fill" size={24} color={colors.background} />
                <Text className="text-background font-semibold text-lg">หยุดบันทึก</Text>
              </View>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={handleCancel}
            activeOpacity={0.7}
            className="bg-surface border border-border rounded-xl py-4 items-center"
          >
            <Text className="text-foreground font-semibold text-lg">ยกเลิก</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenContainer>
  );
}
