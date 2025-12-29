import { describe, it, expect } from "vitest";
import * as storage from "../storage";
import type { Sale, Customer, Trip } from "@/shared/types";

describe("Storage - Sales", () => {
  it("should add and retrieve a sale", async () => {
    const sale: Sale = {
      id: "test-sale-1",
      name: "John Doe",
      phone: "0812345678",
      email: "john@example.com",
      createdAt: new Date().toISOString(),
    };

    await storage.addSale(sale);
    const sales = await storage.getSales();

    expect(sales).toHaveLength(1);
    expect(sales[0].id).toBe("test-sale-1");
    expect(sales[0].name).toBe("John Doe");
  });

  it("should update a sale", async () => {
    const sale: Sale = {
      id: "test-sale-1",
      name: "John Doe",
      createdAt: new Date().toISOString(),
    };

    await storage.addSale(sale);
    await storage.updateSale("test-sale-1", { name: "Jane Doe" });

    const sales = await storage.getSales();
    expect(sales[0].name).toBe("Jane Doe");
  });

  it("should delete a sale", async () => {
    const sale: Sale = {
      id: "test-sale-1",
      name: "John Doe",
      createdAt: new Date().toISOString(),
    };

    await storage.addSale(sale);
    await storage.deleteSale("test-sale-1");

    const sales = await storage.getSales();
    expect(sales).toHaveLength(0);
  });
});

describe("Storage - Customers", () => {
  it("should add and retrieve a customer", async () => {
    const customer: Customer = {
      id: "test-customer-1",
      name: "ABC Company",
      address: "123 Main St, Bangkok",
      phone: "0812345678",
      createdAt: new Date().toISOString(),
    };

    await storage.addCustomer(customer);
    const customers = await storage.getCustomers();

    expect(customers).toHaveLength(1);
    expect(customers[0].id).toBe("test-customer-1");
    expect(customers[0].name).toBe("ABC Company");
  });

  it("should update a customer", async () => {
    const customer: Customer = {
      id: "test-customer-1",
      name: "ABC Company",
      address: "123 Main St",
      createdAt: new Date().toISOString(),
    };

    await storage.addCustomer(customer);
    await storage.updateCustomer("test-customer-1", { address: "456 New St" });

    const customers = await storage.getCustomers();
    expect(customers[0].address).toBe("456 New St");
  });

  it("should delete a customer", async () => {
    const customer: Customer = {
      id: "test-customer-1",
      name: "ABC Company",
      address: "123 Main St",
      createdAt: new Date().toISOString(),
    };

    await storage.addCustomer(customer);
    await storage.deleteCustomer("test-customer-1");

    const customers = await storage.getCustomers();
    expect(customers).toHaveLength(0);
  });
});

describe("Storage - Trips", () => {
  it("should add and retrieve a trip", async () => {
    const trip: Trip = {
      id: "test-trip-1",
      saleId: "sale-1",
      customerId: "customer-1",
      date: "2024-01-15",
      distance: 50,
      fuelRate: 5,
      cost: 250,
      createdAt: new Date().toISOString(),
    };

    await storage.addTrip(trip);
    const trips = await storage.getTrips();

    expect(trips).toHaveLength(1);
    expect(trips[0].id).toBe("test-trip-1");
    expect(trips[0].distance).toBe(50);
    expect(trips[0].cost).toBe(250);
  });

  it("should update a trip", async () => {
    const trip: Trip = {
      id: "test-trip-1",
      saleId: "sale-1",
      customerId: "customer-1",
      date: "2024-01-15",
      distance: 50,
      fuelRate: 5,
      cost: 250,
      createdAt: new Date().toISOString(),
    };

    await storage.addTrip(trip);
    await storage.updateTrip("test-trip-1", { distance: 100, cost: 500 });

    const trips = await storage.getTrips();
    expect(trips[0].distance).toBe(100);
    expect(trips[0].cost).toBe(500);
  });

  it("should delete a trip", async () => {
    const trip: Trip = {
      id: "test-trip-1",
      saleId: "sale-1",
      customerId: "customer-1",
      date: "2024-01-15",
      distance: 50,
      fuelRate: 5,
      cost: 250,
      createdAt: new Date().toISOString(),
    };

    await storage.addTrip(trip);
    await storage.deleteTrip("test-trip-1");

    const trips = await storage.getTrips();
    expect(trips).toHaveLength(0);
  });
});

describe("Storage - Settings", () => {
  it("should get default settings", async () => {
    const settings = await storage.getSettings();
    expect(settings.defaultFuelRate).toBe(5);
  });

  it("should update settings", async () => {
    await storage.updateSettings({ defaultFuelRate: 6 });
    const settings = await storage.getSettings();
    expect(settings.defaultFuelRate).toBe(6);
  });
});
