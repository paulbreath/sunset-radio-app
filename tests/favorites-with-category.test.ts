/**
 * 分类收藏夹功能测试
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  addFavoriteWithCategory,
  removeFavoriteWithCategory,
  getFavoritesByCategory,
  isFavoriteWithCategory,
  getFavoriteCategory,
  getFavoriteCounts,
  clearFavoritesWithCategory,
} from "../lib/favorites-with-category";
import type { RadioStation } from "../types/radio";

// Mock AsyncStorage
const mockStorage: Record<string, string> = {};

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn((key: string) => Promise.resolve(mockStorage[key] || null)),
    setItem: vi.fn((key: string, value: string) => {
      mockStorage[key] = value;
      return Promise.resolve();
    }),
    removeItem: vi.fn((key: string) => {
      delete mockStorage[key];
      return Promise.resolve();
    }),
  },
}));

const mockStation: RadioStation = {
  stationuuid: "test-station-1",
  name: "Test Radio",
  url: "https://example.com/stream",
  url_resolved: "https://example.com/stream",
  country: "USA",
  countrycode: "US",
  language: "english",
  tags: "music,pop",
  votes: 100,
  favicon: "",
  bitrate: 128,
  codec: "MP3",
};

describe("分类收藏夹功能", () => {
  beforeEach(async () => {
    // 清空 mock storage
    Object.keys(mockStorage).forEach((key) => delete mockStorage[key]);
    await clearFavoritesWithCategory();
  });

  it("应该能够添加收藏到指定分类", async () => {
    await addFavoriteWithCategory(mockStation, "music");
    
    const isFav = await isFavoriteWithCategory(mockStation.stationuuid);
    expect(isFav).toBe(true);
    
    const category = await getFavoriteCategory(mockStation.stationuuid);
    expect(category).toBe("music");
  });

  it("应该能够按分类获取收藏列表", async () => {
    await addFavoriteWithCategory(mockStation, "music");
    
    const musicFavorites = await getFavoritesByCategory("music");
    expect(musicFavorites).toHaveLength(1);
    expect(musicFavorites[0].stationuuid).toBe(mockStation.stationuuid);
    
    const newsFavorites = await getFavoritesByCategory("news");
    expect(newsFavorites).toHaveLength(0);
  });

  it("应该能够获取全部收藏", async () => {
    await addFavoriteWithCategory(mockStation, "music");
    
    const allFavorites = await getFavoritesByCategory("all");
    expect(allFavorites).toHaveLength(1);
  });

  it("应该能够移除收藏", async () => {
    await addFavoriteWithCategory(mockStation, "music");
    await removeFavoriteWithCategory(mockStation.stationuuid);
    
    const isFav = await isFavoriteWithCategory(mockStation.stationuuid);
    expect(isFav).toBe(false);
  });

  it("应该能够更新收藏的分类", async () => {
    await addFavoriteWithCategory(mockStation, "music");
    await addFavoriteWithCategory(mockStation, "news");
    
    const category = await getFavoriteCategory(mockStation.stationuuid);
    expect(category).toBe("news");
  });

  it("应该能够获取各分类的收藏数量", async () => {
    const station2: RadioStation = { ...mockStation, stationuuid: "test-station-2" };
    
    await addFavoriteWithCategory(mockStation, "music");
    await addFavoriteWithCategory(station2, "music");
    
    const counts = await getFavoriteCounts();
    expect(counts.all).toBe(2);
    expect(counts.music).toBe(2);
  });

  it("应该能够清空所有收藏", async () => {
    await addFavoriteWithCategory(mockStation, "music");
    await clearFavoritesWithCategory();
    
    const isFav = await isFavoriteWithCategory(mockStation.stationuuid);
    expect(isFav).toBe(false);
  });
});
