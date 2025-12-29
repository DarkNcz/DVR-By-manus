/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema";
export * from "./_core/errors";

// Sale Travel Tracker types

export interface Sale {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  createdAt: string; // ISO date string
}

export interface Customer {
  id: string;
  name: string;
  address: string;
  phone?: string;
  email?: string;
  createdAt: string; // ISO date string
}

export interface RoutePoint {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export interface Trip {
  id: string;
  saleId: string;
  customerId: string;
  date: string; // ISO date string (YYYY-MM-DD)
  distance: number; // กม.
  fuelRate: number; // บาท/กม.
  cost: number; // คำนวณจาก distance * fuelRate
  note?: string;
  route?: RoutePoint[]; // GPS tracking points
  createdAt: string; // ISO date string
}

export interface Settings {
  defaultFuelRate: number; // บาท/กม.
}

// Form input types
export interface SaleInput {
  name: string;
  phone?: string;
  email?: string;
}

export interface CustomerInput {
  name: string;
  address: string;
  phone?: string;
  email?: string;
}

export interface TripInput {
  saleId: string;
  customerId: string;
  date: string; // ISO date string (YYYY-MM-DD)
  distance: number;
  fuelRate: number;
  note?: string;
}

// Report types
export interface DailyReport {
  date: string; // YYYY-MM-DD
  totalTrips: number;
  totalDistance: number;
  totalCost: number;
  salesReports: SaleReport[];
}

export interface MonthlyReport {
  month: string; // YYYY-MM
  totalTrips: number;
  totalDistance: number;
  totalCost: number;
  salesReports: SaleReport[];
}

export interface SaleReport {
  saleId: string;
  saleName: string;
  totalTrips: number;
  totalDistance: number;
  totalCost: number;
  trips: Trip[];
}

// Filter types
export interface TripFilter {
  startDate?: string;
  endDate?: string;
  saleId?: string;
  customerId?: string;
}
