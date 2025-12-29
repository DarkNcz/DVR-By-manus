import { vi } from "vitest";

// Mock AsyncStorage
const mockAsyncStorage = {
  getItem: vi.fn(async (key: string) => {
    return mockAsyncStorage._store[key] || null;
  }),
  setItem: vi.fn(async (key: string, value: string) => {
    mockAsyncStorage._store[key] = value;
  }),
  removeItem: vi.fn(async (key: string) => {
    delete mockAsyncStorage._store[key];
  }),
  clear: vi.fn(async () => {
    mockAsyncStorage._store = {};
  }),
  getAllKeys: vi.fn(async () => {
    return Object.keys(mockAsyncStorage._store);
  }),
  multiGet: vi.fn(async (keys: string[]) => {
    return keys.map((key) => [key, mockAsyncStorage._store[key] || null]);
  }),
  multiSet: vi.fn(async (keyValuePairs: [string, string][]) => {
    keyValuePairs.forEach(([key, value]) => {
      mockAsyncStorage._store[key] = value;
    });
  }),
  multiRemove: vi.fn(async (keys: string[]) => {
    keys.forEach((key) => {
      delete mockAsyncStorage._store[key];
    });
  }),
  _store: {} as Record<string, string>,
};

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: mockAsyncStorage,
}));
