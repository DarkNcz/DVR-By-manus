import { useState, useCallback } from "react";
import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useRouter } from "expo-router";
import * as storage from "@/lib/storage";
import { getTodayString, calculateTripStats, getRecentTrips, formatCurrency, formatDistance } from "@/lib/trip-helpers";
import type { Trip } from "@/shared/types";
import { useFocusEffect } from "@react-navigation/native";

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [todayStats, setTodayStats] = useState({ totalTrips: 0, totalDistance: 0, totalCost: 0 });
  const [recentTrips, setRecentTrips] = useState<Trip[]>([]);

  // Load dashboard data
  const loadDashboard = async () => {
    try {
      const trips = await storage.getTrips();
      const today = getTodayString();
      const todayTrips = trips.filter((trip) => trip.date === today);
      const stats = calculateTripStats(todayTrips);
      setTodayStats(stats);
      setRecentTrips(getRecentTrips(trips, 5));
    } catch (error) {
      console.error("Error loading dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  // Reload when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [])
  );

  if (loading) {
    return (
      <ScreenContainer className="justify-center items-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 gap-6">
          {/* Hero Section */}
          <View className="items-center gap-2">
            <Text className="text-3xl font-bold text-foreground">Sale Travel Tracker</Text>
            <Text className="text-base text-muted text-center">
              บันทึกและจัดการการเดินทางของ Sale
            </Text>
          </View>

          {/* Today Stats */}
          <View>
            <Text className="text-lg font-semibold text-foreground mb-3">สถิติวันนี้</Text>
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                <Text className="text-2xl font-bold text-primary">{todayStats.totalTrips}</Text>
                <Text className="text-sm text-muted mt-1">เที่ยว</Text>
              </View>
              <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                <Text className="text-2xl font-bold text-success">{todayStats.totalDistance.toFixed(0)}</Text>
                <Text className="text-sm text-muted mt-1">กม.</Text>
              </View>
              <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
                <Text className="text-2xl font-bold text-warning">{todayStats.totalCost.toFixed(0)}</Text>
                <Text className="text-sm text-muted mt-1">บาท</Text>
              </View>
            </View>
          </View>

          {/* Quick Action Button */}
          <TouchableOpacity
            onPress={() => router.push("/trips")}
            activeOpacity={0.8}
            className="bg-primary px-6 py-4 rounded-2xl items-center"
          >
            <View className="flex-row items-center gap-2">
              <IconSymbol name="plus.circle.fill" size={24} color={colors.background} />
              <Text className="text-background font-semibold text-lg">บันทึกการเดินทาง</Text>
            </View>
          </TouchableOpacity>

          {/* Recent Trips */}
          <View>
            <Text className="text-lg font-semibold text-foreground mb-3">การเดินทางล่าสุด</Text>
            {recentTrips.length === 0 ? (
              <View className="bg-surface rounded-2xl p-6 border border-border items-center">
                <Text className="text-muted text-center">ยังไม่มีข้อมูลการเดินทาง</Text>
              </View>
            ) : (
              <View className="gap-3">
                {recentTrips.map((trip) => (
                  <View
                    key={trip.id}
                    className="bg-surface rounded-xl p-4 border border-border"
                  >
                    <View className="flex-row justify-between items-start mb-2">
                      <Text className="text-base font-semibold text-foreground flex-1">
                        {trip.date}
                      </Text>
                      <Text className="text-base font-bold text-primary">
                        {formatCurrency(trip.cost)}
                      </Text>
                    </View>
                    <Text className="text-sm text-muted">
                      {formatDistance(trip.distance)} • {trip.fuelRate} บาท/กม.
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
