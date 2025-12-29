/**
 * Helper functions for trip calculations and filtering
 */

import type { Trip, Sale, DailyReport, MonthlyReport, SaleReport, TripFilter } from "@/shared/types";

/**
 * Calculate trip cost
 */
export function calculateTripCost(distance: number, fuelRate: number): number {
  return distance * fuelRate;
}

/**
 * Filter trips by criteria
 */
export function filterTrips(trips: Trip[], filter: TripFilter): Trip[] {
  let filtered = [...trips];

  if (filter.startDate) {
    filtered = filtered.filter((trip) => trip.date >= filter.startDate!);
  }

  if (filter.endDate) {
    filtered = filtered.filter((trip) => trip.date <= filter.endDate!);
  }

  if (filter.saleId) {
    filtered = filtered.filter((trip) => trip.saleId === filter.saleId);
  }

  if (filter.customerId) {
    filtered = filtered.filter((trip) => trip.customerId === filter.customerId);
  }

  return filtered;
}

/**
 * Get trips for a specific date (YYYY-MM-DD)
 */
export function getTripsByDate(trips: Trip[], date: string): Trip[] {
  return trips.filter((trip) => trip.date === date);
}

/**
 * Get trips for a specific month (YYYY-MM)
 */
export function getTripsByMonth(trips: Trip[], month: string): Trip[] {
  return trips.filter((trip) => trip.date.startsWith(month));
}

/**
 * Get trips for a specific sale
 */
export function getTripsBySale(trips: Trip[], saleId: string): Trip[] {
  return trips.filter((trip) => trip.saleId === saleId);
}

/**
 * Calculate total statistics for trips
 */
export function calculateTripStats(trips: Trip[]): {
  totalTrips: number;
  totalDistance: number;
  totalCost: number;
} {
  return {
    totalTrips: trips.length,
    totalDistance: trips.reduce((sum, trip) => sum + trip.distance, 0),
    totalCost: trips.reduce((sum, trip) => sum + trip.cost, 0),
  };
}

/**
 * Generate daily report
 */
export function generateDailyReport(trips: Trip[], sales: Sale[], date: string): DailyReport {
  const dayTrips = getTripsByDate(trips, date);
  const stats = calculateTripStats(dayTrips);

  // Group trips by sale
  const salesReports: SaleReport[] = sales
    .map((sale) => {
      const saleTrips = getTripsBySale(dayTrips, sale.id);
      const saleStats = calculateTripStats(saleTrips);

      return {
        saleId: sale.id,
        saleName: sale.name,
        totalTrips: saleStats.totalTrips,
        totalDistance: saleStats.totalDistance,
        totalCost: saleStats.totalCost,
        trips: saleTrips.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      };
    })
    .filter((report) => report.totalTrips > 0); // Only include sales with trips

  return {
    date,
    totalTrips: stats.totalTrips,
    totalDistance: stats.totalDistance,
    totalCost: stats.totalCost,
    salesReports,
  };
}

/**
 * Generate monthly report
 */
export function generateMonthlyReport(trips: Trip[], sales: Sale[], month: string): MonthlyReport {
  const monthTrips = getTripsByMonth(trips, month);
  const stats = calculateTripStats(monthTrips);

  // Group trips by sale
  const salesReports: SaleReport[] = sales
    .map((sale) => {
      const saleTrips = getTripsBySale(monthTrips, sale.id);
      const saleStats = calculateTripStats(saleTrips);

      return {
        saleId: sale.id,
        saleName: sale.name,
        totalTrips: saleStats.totalTrips,
        totalDistance: saleStats.totalDistance,
        totalCost: saleStats.totalCost,
        trips: saleTrips.sort((a, b) => b.date.localeCompare(a.date)),
      };
    })
    .filter((report) => report.totalTrips > 0); // Only include sales with trips

  return {
    month,
    totalTrips: stats.totalTrips,
    totalDistance: stats.totalDistance,
    totalCost: stats.totalCost,
    salesReports,
  };
}

/**
 * Get recent trips (sorted by createdAt, descending)
 */
export function getRecentTrips(trips: Trip[], limit: number = 5): Trip[] {
  return [...trips].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
}

/**
 * Format date to YYYY-MM-DD
 */
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Format date to YYYY-MM
 */
export function formatMonth(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

/**
 * Get today's date string (YYYY-MM-DD)
 */
export function getTodayString(): string {
  return formatDate(new Date());
}

/**
 * Get current month string (YYYY-MM)
 */
export function getCurrentMonthString(): string {
  return formatMonth(new Date());
}

/**
 * Parse date string to Date object
 */
export function parseDate(dateString: string): Date {
  return new Date(dateString);
}

/**
 * Format number with commas
 */
export function formatNumber(num: number, decimals: number = 2): string {
  return num.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Format currency (Thai Baht)
 */
export function formatCurrency(amount: number): string {
  return `฿${formatNumber(amount, 2)}`;
}

/**
 * Format distance
 */
export function formatDistance(distance: number): string {
  return `${formatNumber(distance, 2)} กม.`;
}
