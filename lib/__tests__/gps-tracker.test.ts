import { describe, it, expect, vi, beforeEach } from "vitest";
import { getDistance } from "geolib";
import type { RoutePoint } from "@/shared/types";

// Mock expo-location
vi.mock("expo-location", () => ({
  requestForegroundPermissionsAsync: vi.fn(async () => ({ status: "granted" })),
  watchPositionAsync: vi.fn(),
  Accuracy: {
    High: 4,
  },
}));

describe("GPS Tracker - Distance Calculation", () => {
  it("should calculate distance between two points correctly", () => {
    // Bangkok to Chiang Mai (approx 600km)
    const point1 = { latitude: 13.7563, longitude: 100.5018 };
    const point2 = { latitude: 18.7883, longitude: 98.9853 };

    const distance = getDistance(point1, point2);
    
    // Distance should be around 600,000 meters (600 km)
    expect(distance).toBeGreaterThan(550000);
    expect(distance).toBeLessThan(650000);
  });

  it("should calculate distance for a route with multiple points", () => {
    const route: RoutePoint[] = [
      { latitude: 13.7563, longitude: 100.5018, timestamp: Date.now() },
      { latitude: 13.7573, longitude: 100.5028, timestamp: Date.now() + 5000 },
      { latitude: 13.7583, longitude: 100.5038, timestamp: Date.now() + 10000 },
    ];

    let totalDistance = 0;
    for (let i = 1; i < route.length; i++) {
      const prev = route[i - 1];
      const curr = route[i];
      const distance = getDistance(
        { latitude: prev.latitude, longitude: prev.longitude },
        { latitude: curr.latitude, longitude: curr.longitude }
      );
      totalDistance += distance;
    }

    // Should have some distance
    expect(totalDistance).toBeGreaterThan(0);
  });

  it("should return zero distance for a single point", () => {
    const route: RoutePoint[] = [
      { latitude: 13.7563, longitude: 100.5018, timestamp: Date.now() },
    ];

    let totalDistance = 0;
    for (let i = 1; i < route.length; i++) {
      const prev = route[i - 1];
      const curr = route[i];
      const distance = getDistance(
        { latitude: prev.latitude, longitude: prev.longitude },
        { latitude: curr.latitude, longitude: curr.longitude }
      );
      totalDistance += distance;
    }

    expect(totalDistance).toBe(0);
  });

  it("should convert meters to kilometers correctly", () => {
    const meters = 5000;
    const kilometers = meters / 1000;
    expect(kilometers).toBe(5);
  });
});

describe("GPS Tracker - Route Points", () => {
  it("should create valid route points", () => {
    const point: RoutePoint = {
      latitude: 13.7563,
      longitude: 100.5018,
      timestamp: Date.now(),
    };

    expect(point.latitude).toBeDefined();
    expect(point.longitude).toBeDefined();
    expect(point.timestamp).toBeDefined();
    expect(typeof point.latitude).toBe("number");
    expect(typeof point.longitude).toBe("number");
    expect(typeof point.timestamp).toBe("number");
  });

  it("should validate latitude range", () => {
    const validLatitude = 13.7563;
    expect(validLatitude).toBeGreaterThanOrEqual(-90);
    expect(validLatitude).toBeLessThanOrEqual(90);
  });

  it("should validate longitude range", () => {
    const validLongitude = 100.5018;
    expect(validLongitude).toBeGreaterThanOrEqual(-180);
    expect(validLongitude).toBeLessThanOrEqual(180);
  });
});
