import { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { MapViewWrapper } from "@/components/map-view-wrapper";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as storage from "@/lib/storage";
import { formatDistance, formatCurrency } from "@/lib/trip-helpers";
import type { Trip, Customer } from "@/shared/types";

export default function MapViewScreen() {
  const colors = useColors();
  const router = useRouter();
  const params = useLocalSearchParams<{ tripId: string }>();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  const loadTripData = useCallback(async () => {
    try {
      const trips = await storage.getTrips();
      const foundTrip = trips.find((t) => t.id === params.tripId);

      if (!foundTrip) {
        Alert.alert("ไม่พบข้อมูล", "ไม่พบข้อมูลการเดินทาง");
        router.back();
        return;
      }

      if (!foundTrip.route || foundTrip.route.length === 0) {
        Alert.alert("ไม่มีข้อมูลเส้นทาง", "การเดินทางนี้ไม่มีข้อมูล GPS");
        router.back();
        return;
      }

      setTrip(foundTrip);

      // Load customer data
      const customers = await storage.getCustomers();
      const foundCustomer = customers.find((c) => c.id === foundTrip.customerId);
      if (foundCustomer) {
        setCustomer(foundCustomer);
      }
    } catch (error) {
      console.error("Error loading trip data:", error);
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถโหลดข้อมูลได้");
    } finally {
      setLoading(false);
    }
  }, [params.tripId, router]);

  useEffect(() => {
    loadTripData();
  }, [loadTripData]);

  if (loading || !trip || !trip.route) {
    return (
      <ScreenContainer className="justify-center items-center">
        <Text className="text-muted">กำลังโหลด...</Text>
      </ScreenContainer>
    );
  }



  // Calculate map region from route points
  const coordinates = trip.route.map((point) => ({
    latitude: point.latitude,
    longitude: point.longitude,
  }));

  const latitudes = coordinates.map((c) => c.latitude);
  const longitudes = coordinates.map((c) => c.longitude);

  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);

  const centerLat = (minLat + maxLat) / 2;
  const centerLng = (minLng + maxLng) / 2;
  const latDelta = (maxLat - minLat) * 1.5 || 0.01;
  const lngDelta = (maxLng - minLng) * 1.5 || 0.01;

  const startPoint = coordinates[0];
  const endPoint = coordinates[coordinates.length - 1];

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapViewWrapper
        region={{
          latitude: centerLat,
          longitude: centerLng,
          latitudeDelta: latDelta,
          longitudeDelta: lngDelta,
        }}
        coordinates={coordinates}
        startPoint={startPoint}
        endPoint={endPoint}
        endTitle={customer?.name || "จุดสิ้นสุด"}
        endDescription={customer?.address}
        polylineColor={colors.primary}
      />

      {/* Info Card */}
      <View style={styles.infoCard}>
        <View className="flex-row justify-between items-start mb-3">
          <View className="flex-1">
            <Text className="text-lg font-bold text-foreground mb-1">{trip.date}</Text>
            {customer && (
              <Text className="text-sm text-muted" numberOfLines={2}>
                {customer.name} • {customer.address}
              </Text>
            )}
          </View>
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.6}
            className="ml-3 p-2"
          >
            <IconSymbol name="xmark" size={24} color={colors.muted} />
          </TouchableOpacity>
        </View>

        <View className="flex-row gap-3">
          <View className="flex-1 bg-surface rounded-xl p-3 border border-border">
            <Text className="text-xs text-muted mb-1">ระยะทาง</Text>
            <Text className="text-lg font-bold text-primary">
              {formatDistance(trip.distance)}
            </Text>
          </View>
          <View className="flex-1 bg-surface rounded-xl p-3 border border-border">
            <Text className="text-xs text-muted mb-1">ค่าเดินทาง</Text>
            <Text className="text-lg font-bold text-success">
              {formatCurrency(trip.cost)}
            </Text>
          </View>
          <View className="flex-1 bg-surface rounded-xl p-3 border border-border">
            <Text className="text-xs text-muted mb-1">จุดบันทึก</Text>
            <Text className="text-lg font-bold text-warning">
              {trip.route.length}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  infoCard: {
    position: "absolute",
    bottom: 20,
    left: 16,
    right: 16,
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
});
