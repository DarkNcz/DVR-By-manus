import { describe, it, expect } from "vitest";
import {
  calculateTripCost,
  calculateTripStats,
  generateDailyReport,
  generateMonthlyReport,
  formatCurrency,
  formatDistance,
  getTodayString,
  getCurrentMonthString,
} from "../trip-helpers";
import type { Trip, Sale } from "@/shared/types";

describe("Trip Helpers - Calculations", () => {
  it("should calculate trip cost correctly", () => {
    expect(calculateTripCost(50, 5)).toBe(250);
    expect(calculateTripCost(100, 4.5)).toBe(450);
    expect(calculateTripCost(0, 5)).toBe(0);
  });

  it("should calculate trip stats correctly", () => {
    const trips: Trip[] = [
      {
        id: "1",
        saleId: "sale-1",
        customerId: "customer-1",
        date: "2024-01-15",
        distance: 50,
        fuelRate: 5,
        cost: 250,
        createdAt: "2024-01-15T10:00:00Z",
      },
      {
        id: "2",
        saleId: "sale-1",
        customerId: "customer-2",
        date: "2024-01-15",
        distance: 30,
        fuelRate: 5,
        cost: 150,
        createdAt: "2024-01-15T14:00:00Z",
      },
    ];

    const stats = calculateTripStats(trips);
    expect(stats.totalTrips).toBe(2);
    expect(stats.totalDistance).toBe(80);
    expect(stats.totalCost).toBe(400);
  });

  it("should handle empty trips array", () => {
    const stats = calculateTripStats([]);
    expect(stats.totalTrips).toBe(0);
    expect(stats.totalDistance).toBe(0);
    expect(stats.totalCost).toBe(0);
  });
});

describe("Trip Helpers - Reports", () => {
  const sales: Sale[] = [
    { id: "sale-1", name: "John Doe", createdAt: "2024-01-01T00:00:00Z" },
    { id: "sale-2", name: "Jane Smith", createdAt: "2024-01-01T00:00:00Z" },
  ];

  const trips: Trip[] = [
    {
      id: "1",
      saleId: "sale-1",
      customerId: "customer-1",
      date: "2024-01-15",
      distance: 50,
      fuelRate: 5,
      cost: 250,
      createdAt: "2024-01-15T10:00:00Z",
    },
    {
      id: "2",
      saleId: "sale-1",
      customerId: "customer-2",
      date: "2024-01-15",
      distance: 30,
      fuelRate: 5,
      cost: 150,
      createdAt: "2024-01-15T14:00:00Z",
    },
    {
      id: "3",
      saleId: "sale-2",
      customerId: "customer-1",
      date: "2024-01-16",
      distance: 40,
      fuelRate: 5,
      cost: 200,
      createdAt: "2024-01-16T10:00:00Z",
    },
  ];

  it("should generate daily report correctly", () => {
    const report = generateDailyReport(trips, sales, "2024-01-15");

    expect(report.date).toBe("2024-01-15");
    expect(report.totalTrips).toBe(2);
    expect(report.totalDistance).toBe(80);
    expect(report.totalCost).toBe(400);
    expect(report.salesReports).toHaveLength(1);
    expect(report.salesReports[0].saleName).toBe("John Doe");
    expect(report.salesReports[0].totalTrips).toBe(2);
  });

  it("should generate monthly report correctly", () => {
    const report = generateMonthlyReport(trips, sales, "2024-01");

    expect(report.month).toBe("2024-01");
    expect(report.totalTrips).toBe(3);
    expect(report.totalDistance).toBe(120);
    expect(report.totalCost).toBe(600);
    expect(report.salesReports).toHaveLength(2);
  });

  it("should handle empty date range", () => {
    const report = generateDailyReport(trips, sales, "2024-12-31");
    expect(report.totalTrips).toBe(0);
    expect(report.salesReports).toHaveLength(0);
  });
});

describe("Trip Helpers - Formatting", () => {
  it("should format currency correctly", () => {
    expect(formatCurrency(250)).toBe("฿250.00");
    expect(formatCurrency(1500.5)).toBe("฿1,500.50");
    expect(formatCurrency(0)).toBe("฿0.00");
  });

  it("should format distance correctly", () => {
    expect(formatDistance(50)).toBe("50.00 กม.");
    expect(formatDistance(100.5)).toBe("100.50 กม.");
    expect(formatDistance(0)).toBe("0.00 กม.");
  });

  it("should get today string in correct format", () => {
    const today = getTodayString();
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("should get current month string in correct format", () => {
    const month = getCurrentMonthString();
    expect(month).toMatch(/^\d{4}-\d{2}$/);
  });
});
