/**
 * Storage utilities for Sale Travel Tracker
 * Using AsyncStorage for local data persistence
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { v4 as uuidv4 } from "uuid";
import type { Sale, Customer, Trip, Settings } from "@/shared/types";

// Generate unique ID
export function generateId(): string {
  return uuidv4();
}

// Storage keys
const KEYS = {
  SALES: "@sales",
  CUSTOMERS: "@customers",
  TRIPS: "@trips",
  SETTINGS: "@settings",
} as const;

// Default settings
const DEFAULT_SETTINGS: Settings = {
  defaultFuelRate: 5, // บาท/กม.
};

// Generic storage functions
async function getItem<T>(key: string): Promise<T | null> {
  try {
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error(`Error getting ${key}:`, error);
    return null;
  }
}

async function setItem<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error setting ${key}:`, error);
    throw error;
  }
}

// Sales
export async function getSales(): Promise<Sale[]> {
  const sales = await getItem<Sale[]>(KEYS.SALES);
  return sales || [];
}

export async function saveSales(sales: Sale[]): Promise<void> {
  await setItem(KEYS.SALES, sales);
}

export async function addSale(sale: Sale): Promise<void> {
  const sales = await getSales();
  sales.push(sale);
  await saveSales(sales);
}

export async function updateSale(id: string, updates: Partial<Sale>): Promise<void> {
  const sales = await getSales();
  const index = sales.findIndex((s) => s.id === id);
  if (index !== -1) {
    sales[index] = { ...sales[index], ...updates };
    await saveSales(sales);
  }
}

export async function deleteSale(id: string): Promise<void> {
  const sales = await getSales();
  const filtered = sales.filter((s) => s.id !== id);
  await saveSales(filtered);
}

export async function getSaleById(id: string): Promise<Sale | null> {
  const sales = await getSales();
  return sales.find((s) => s.id === id) || null;
}

// Customers
export async function getCustomers(): Promise<Customer[]> {
  const customers = await getItem<Customer[]>(KEYS.CUSTOMERS);
  return customers || [];
}

export async function saveCustomers(customers: Customer[]): Promise<void> {
  await setItem(KEYS.CUSTOMERS, customers);
}

export async function addCustomer(customer: Customer): Promise<void> {
  const customers = await getCustomers();
  customers.push(customer);
  await saveCustomers(customers);
}

export async function updateCustomer(id: string, updates: Partial<Customer>): Promise<void> {
  const customers = await getCustomers();
  const index = customers.findIndex((c) => c.id === id);
  if (index !== -1) {
    customers[index] = { ...customers[index], ...updates };
    await saveCustomers(customers);
  }
}

export async function deleteCustomer(id: string): Promise<void> {
  const customers = await getCustomers();
  const filtered = customers.filter((c) => c.id !== id);
  await saveCustomers(filtered);
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  const customers = await getCustomers();
  return customers.find((c) => c.id === id) || null;
}

// Trips
export async function getTrips(): Promise<Trip[]> {
  const trips = await getItem<Trip[]>(KEYS.TRIPS);
  return trips || [];
}

export async function saveTrips(trips: Trip[]): Promise<void> {
  await setItem(KEYS.TRIPS, trips);
}

export async function addTrip(trip: Trip): Promise<void> {
  const trips = await getTrips();
  trips.push(trip);
  await saveTrips(trips);
}

export async function updateTrip(id: string, updates: Partial<Trip>): Promise<void> {
  const trips = await getTrips();
  const index = trips.findIndex((t) => t.id === id);
  if (index !== -1) {
    trips[index] = { ...trips[index], ...updates };
    await saveTrips(trips);
  }
}

export async function deleteTrip(id: string): Promise<void> {
  const trips = await getTrips();
  const filtered = trips.filter((t) => t.id !== id);
  await saveTrips(filtered);
}

export async function getTripById(id: string): Promise<Trip | null> {
  const trips = await getTrips();
  return trips.find((t) => t.id === id) || null;
}

// Settings
export async function getSettings(): Promise<Settings> {
  const settings = await getItem<Settings>(KEYS.SETTINGS);
  return settings || DEFAULT_SETTINGS;
}

export async function saveSettings(settings: Settings): Promise<void> {
  await setItem(KEYS.SETTINGS, settings);
}

export async function updateSettings(updates: Partial<Settings>): Promise<void> {
  const settings = await getSettings();
  await saveSettings({ ...settings, ...updates });
}

// Clear all data (for testing/reset)
export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([KEYS.SALES, KEYS.CUSTOMERS, KEYS.TRIPS, KEYS.SETTINGS]);
  } catch (error) {
    console.error("Error clearing data:", error);
    throw error;
  }
}
