import * as Location from "expo-location";
import { getDistance } from "geolib";
import type { RoutePoint } from "@/shared/types";

export interface GPSTrackerState {
  isTracking: boolean;
  route: RoutePoint[];
  totalDistance: number; // in meters
}

class GPSTracker {
  private isTracking = false;
  private route: RoutePoint[] = [];
  private locationSubscription: Location.LocationSubscription | null = null;
  private listeners: Array<(state: GPSTrackerState) => void> = [];

  /**
   * Request location permissions
   */
  async requestPermissions(): Promise<boolean> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === "granted";
  }

  /**
   * Start tracking GPS location
   */
  async startTracking(): Promise<void> {
    if (this.isTracking) {
      return;
    }

    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      throw new Error("Location permission not granted");
    }

    this.isTracking = true;
    this.route = [];

    // Subscribe to location updates
    this.locationSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000, // Update every 5 seconds
        distanceInterval: 10, // Or when moved 10 meters
      },
      (location) => {
        const point: RoutePoint = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          timestamp: location.timestamp,
        };
        this.route.push(point);
        this.notifyListeners();
      }
    );
  }

  /**
   * Stop tracking GPS location
   */
  stopTracking(): void {
    if (!this.isTracking) {
      return;
    }

    this.isTracking = false;
    if (this.locationSubscription) {
      this.locationSubscription.remove();
      this.locationSubscription = null;
    }
    this.notifyListeners();
  }

  /**
   * Get current tracking state
   */
  getState(): GPSTrackerState {
    return {
      isTracking: this.isTracking,
      route: [...this.route],
      totalDistance: this.calculateTotalDistance(),
    };
  }

  /**
   * Calculate total distance from route points
   */
  private calculateTotalDistance(): number {
    if (this.route.length < 2) {
      return 0;
    }

    let totalDistance = 0;
    for (let i = 1; i < this.route.length; i++) {
      const prev = this.route[i - 1];
      const curr = this.route[i];
      const distance = getDistance(
        { latitude: prev.latitude, longitude: prev.longitude },
        { latitude: curr.latitude, longitude: curr.longitude }
      );
      totalDistance += distance;
    }

    return totalDistance; // in meters
  }

  /**
   * Convert meters to kilometers
   */
  getDistanceInKm(): number {
    return this.calculateTotalDistance() / 1000;
  }

  /**
   * Reset tracker
   */
  reset(): void {
    this.stopTracking();
    this.route = [];
    this.notifyListeners();
  }

  /**
   * Subscribe to state changes
   */
  subscribe(listener: (state: GPSTrackerState) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  /**
   * Notify all listeners
   */
  private notifyListeners(): void {
    const state = this.getState();
    this.listeners.forEach((listener) => listener(state));
  }
}

// Singleton instance
export const gpsTracker = new GPSTracker();
