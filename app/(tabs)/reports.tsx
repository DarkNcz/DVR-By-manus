import { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as storage from "@/lib/storage";
import {
  generateDailyReport,
  generateMonthlyReport,
  formatCurrency,
  formatDistance,
  getTodayString,
  getCurrentMonthString,
} from "@/lib/trip-helpers";
import type { DailyReport, MonthlyReport, SaleReport } from "@/shared/types";
import { useFocusEffect } from "@react-navigation/native";

export default function ReportsScreen() {
  const colors = useColors();
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState<"daily" | "monthly">("daily");
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthString());
  const [dailyReport, setDailyReport] = useState<DailyReport | null>(null);
  const [monthlyReport, setMonthlyReport] = useState<MonthlyReport | null>(null);
  const [expandedSaleIds, setExpandedSaleIds] = useState<Set<string>>(new Set());

  // Load reports
  const loadReports = useCallback(async () => {
    try {
      const [trips, sales] = await Promise.all([
        storage.getTrips(),
        storage.getSales(),
      ]);

      // Generate daily report
      const daily = generateDailyReport(trips, sales, selectedDate);
      setDailyReport(daily);

      // Generate monthly report
      const monthly = generateMonthlyReport(trips, sales, selectedMonth);
      setMonthlyReport(monthly);
    } catch (error) {
      console.error("Error loading reports:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedDate, selectedMonth]);

  // Reload when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadReports();
    }, [loadReports])
  );

  // Toggle expand/collapse sale report
  const toggleSaleExpand = (saleId: string) => {
    const newExpanded = new Set(expandedSaleIds);
    if (newExpanded.has(saleId)) {
      newExpanded.delete(saleId);
    } else {
      newExpanded.add(saleId);
    }
    setExpandedSaleIds(newExpanded);
  };

  // Render sale report item
  const renderSaleReport = (report: SaleReport) => {
    const isExpanded = expandedSaleIds.has(report.saleId);

    return (
      <View key={report.saleId} className="mb-3">
        <TouchableOpacity
          onPress={() => toggleSaleExpand(report.saleId)}
          activeOpacity={0.7}
          className="bg-surface rounded-xl p-4 border border-border"
        >
          <View className="flex-row justify-between items-start">
            <View className="flex-1">
              <Text className="text-lg font-semibold text-foreground mb-2">
                {report.saleName}
              </Text>
              <View className="flex-row gap-4">
                <View>
                  <Text className="text-xs text-muted">เที่ยว</Text>
                  <Text className="text-base font-semibold text-primary">
                    {report.totalTrips}
                  </Text>
                </View>
                <View>
                  <Text className="text-xs text-muted">ระยะทาง</Text>
                  <Text className="text-base font-semibold text-success">
                    {report.totalDistance.toFixed(0)} กม.
                  </Text>
                </View>
                <View>
                  <Text className="text-xs text-muted">ค่าใช้จ่าย</Text>
                  <Text className="text-base font-semibold text-warning">
                    {report.totalCost.toFixed(0)} บาท
                  </Text>
                </View>
              </View>
            </View>
            <IconSymbol
              name="chevron.right"
              size={20}
              color={colors.muted}
              style={{ transform: [{ rotate: isExpanded ? "90deg" : "0deg" }] }}
            />
          </View>
        </TouchableOpacity>

        {/* Expanded trip details */}
        {isExpanded && report.trips.length > 0 && (
          <View className="mt-2 ml-4 gap-2">
            {report.trips.map((trip) => (
              <View
                key={trip.id}
                className="bg-background rounded-lg p-3 border border-border"
              >
                <Text className="text-sm font-medium text-foreground mb-1">
                  {trip.date}
                </Text>
                <Text className="text-xs text-muted">
                  {formatDistance(trip.distance)} • {trip.fuelRate} บาท/กม. = {formatCurrency(trip.cost)}
                </Text>
                {trip.note && (
                  <Text className="text-xs text-muted mt-1" numberOfLines={2}>
                    {trip.note}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <ScreenContainer className="justify-center items-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  const currentReport = reportType === "daily" ? dailyReport : monthlyReport;

  return (
    <ScreenContainer className="p-4">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Text className="text-2xl font-bold text-foreground mb-4">รายงาน</Text>

        {/* Report Type Switcher */}
        <View className="flex-row gap-2 mb-4">
          <TouchableOpacity
            onPress={() => setReportType("daily")}
            activeOpacity={0.7}
            className={`flex-1 py-3 rounded-xl items-center ${
              reportType === "daily" ? "bg-primary" : "bg-surface border border-border"
            }`}
          >
            <Text
              className={`font-semibold ${
                reportType === "daily" ? "text-background" : "text-foreground"
              }`}
            >
              รายวัน
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setReportType("monthly")}
            activeOpacity={0.7}
            className={`flex-1 py-3 rounded-xl items-center ${
              reportType === "monthly" ? "bg-primary" : "bg-surface border border-border"
            }`}
          >
            <Text
              className={`font-semibold ${
                reportType === "monthly" ? "text-background" : "text-foreground"
              }`}
            >
              รายเดือน
            </Text>
          </TouchableOpacity>
        </View>

        {/* Date/Month Picker */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-foreground mb-2">
            {reportType === "daily" ? "เลือกวันที่ (YYYY-MM-DD)" : "เลือกเดือน (YYYY-MM)"}
          </Text>
          <TextInput
            value={reportType === "daily" ? selectedDate : selectedMonth}
            onChangeText={(text) => {
              if (reportType === "daily") {
                setSelectedDate(text);
              } else {
                setSelectedMonth(text);
              }
            }}
            placeholder={reportType === "daily" ? "YYYY-MM-DD" : "YYYY-MM"}
            placeholderTextColor={colors.muted}
            className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground"
            style={{ color: colors.foreground }}
          />
        </View>

        {/* Summary Stats */}
        {currentReport && (
          <>
            <View className="bg-primary/10 rounded-2xl p-4 mb-4 border border-primary">
              <Text className="text-sm font-medium text-foreground mb-3">
                สรุปรวม{reportType === "daily" ? "วันนี้" : "เดือนนี้"}
              </Text>
              <View className="flex-row justify-between">
                <View className="items-center">
                  <Text className="text-2xl font-bold text-primary">
                    {currentReport.totalTrips}
                  </Text>
                  <Text className="text-xs text-muted mt-1">เที่ยว</Text>
                </View>
                <View className="items-center">
                  <Text className="text-2xl font-bold text-success">
                    {currentReport.totalDistance.toFixed(0)}
                  </Text>
                  <Text className="text-xs text-muted mt-1">กม.</Text>
                </View>
                <View className="items-center">
                  <Text className="text-2xl font-bold text-warning">
                    {currentReport.totalCost.toFixed(0)}
                  </Text>
                  <Text className="text-xs text-muted mt-1">บาท</Text>
                </View>
              </View>
            </View>

            {/* Sales Reports */}
            <Text className="text-lg font-semibold text-foreground mb-3">
              รายละเอียดแยกตาม Sale
            </Text>

            {currentReport.salesReports.length === 0 ? (
              <View className="bg-surface rounded-2xl p-6 border border-border items-center">
                <Text className="text-muted text-center">
                  ไม่มีข้อมูลการเดินทางในช่วงเวลานี้
                </Text>
              </View>
            ) : (
              <View>
                {currentReport.salesReports.map((report) => renderSaleReport(report))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
