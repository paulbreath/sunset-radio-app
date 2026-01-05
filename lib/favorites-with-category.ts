/**
 * 分类收藏管理服务
 * 使用AsyncStorage本地存储
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import type { RadioStation } from "@/types/radio";
import type { FavoriteStation } from "@/types/favorite-category";

const FAVORITES_WITH_CATEGORY_KEY = "@global_radio_favorites_v2";
const FAVORITES_STATIONS_KEY = "@global_radio_favorites_stations_v2";

/**
 * 获取所有收藏（带分类）
 */
export async function getFavoritesWithCategory(): Promise<FavoriteStation[]> {
  try {
    const data = await AsyncStorage.getItem(FAVORITES_WITH_CATEGORY_KEY);
    if (!data) return [];
    
    return JSON.parse(data);
  } catch (error) {
    console.error("Error getting favorites with category:", error);
    return [];
  }
}

/**
 * 获取所有收藏的电台详情
 */
export async function getFavoriteStationsWithCategory(): Promise<RadioStation[]> {
  try {
    const data = await AsyncStorage.getItem(FAVORITES_STATIONS_KEY);
    if (!data) return [];
    
    return JSON.parse(data);
  } catch (error) {
    console.error("Error getting favorite stations:", error);
    return [];
  }
}

/**
 * 根据分类获取收藏的电台
 */
export async function getFavoritesByCategory(categoryId: string): Promise<RadioStation[]> {
  try {
    const favorites = await getFavoritesWithCategory();
    const stations = await getFavoriteStationsWithCategory();
    
    if (categoryId === "all") {
      return stations;
    }
    
    const favoriteIds = favorites
      .filter(f => f.categoryId === categoryId)
      .map(f => f.stationId);
    
    return stations.filter(s => favoriteIds.includes(s.stationuuid));
  } catch (error) {
    console.error("Error getting favorites by category:", error);
    return [];
  }
}

/**
 * 获取所有收藏的电台ID
 */
export async function getFavoriteIds(): Promise<string[]> {
  try {
    const favorites = await getFavoritesWithCategory();
    return favorites.map(f => f.stationId);
  } catch (error) {
    console.error("Error getting favorite IDs:", error);
    return [];
  }
}

/**
 * 添加收藏（带分类）
 */
export async function addFavoriteWithCategory(
  station: RadioStation,
  categoryId: string
): Promise<void> {
  try {
    // 检查是否已存在
    const favorites = await getFavoritesWithCategory();
    const existingIndex = favorites.findIndex(f => f.stationId === station.stationuuid);
    
    if (existingIndex >= 0) {
      // 更新分类
      favorites[existingIndex].categoryId = categoryId;
      favorites[existingIndex].addedAt = Date.now();
    } else {
      // 添加新收藏
      const favorite: FavoriteStation = {
        stationId: station.stationuuid,
        categoryId,
        addedAt: Date.now(),
      };
      favorites.push(favorite);
      
      // 添加到详情列表
      const stations = await getFavoriteStationsWithCategory();
      stations.unshift(station);
      await AsyncStorage.setItem(FAVORITES_STATIONS_KEY, JSON.stringify(stations));
    }
    
    await AsyncStorage.setItem(FAVORITES_WITH_CATEGORY_KEY, JSON.stringify(favorites));
  } catch (error) {
    console.error("Error adding favorite with category:", error);
    throw error;
  }
}

/**
 * 移除收藏
 */
export async function removeFavoriteWithCategory(stationId: string): Promise<void> {
  try {
    // 从收藏列表移除
    const favorites = await getFavoritesWithCategory();
    const filtered = favorites.filter(f => f.stationId !== stationId);
    await AsyncStorage.setItem(FAVORITES_WITH_CATEGORY_KEY, JSON.stringify(filtered));
    
    // 从详情列表移除
    const stations = await getFavoriteStationsWithCategory();
    const filteredStations = stations.filter(s => s.stationuuid !== stationId);
    await AsyncStorage.setItem(FAVORITES_STATIONS_KEY, JSON.stringify(filteredStations));
  } catch (error) {
    console.error("Error removing favorite:", error);
    throw error;
  }
}

/**
 * 检查是否已收藏
 */
export async function isFavoriteWithCategory(stationId: string): Promise<boolean> {
  const ids = await getFavoriteIds();
  return ids.includes(stationId);
}

/**
 * 获取电台的收藏分类
 */
export async function getFavoriteCategory(stationId: string): Promise<string | null> {
  try {
    const favorites = await getFavoritesWithCategory();
    const favorite = favorites.find(f => f.stationId === stationId);
    return favorite?.categoryId || null;
  } catch (error) {
    console.error("Error getting favorite category:", error);
    return null;
  }
}

/**
 * 获取各分类的收藏数量
 */
export async function getFavoriteCounts(): Promise<Record<string, number>> {
  try {
    const favorites = await getFavoritesWithCategory();
    const counts: Record<string, number> = { all: favorites.length };
    
    favorites.forEach(f => {
      counts[f.categoryId] = (counts[f.categoryId] || 0) + 1;
    });
    
    return counts;
  } catch (error) {
    console.error("Error getting favorite counts:", error);
    return {};
  }
}

/**
 * 清空所有收藏
 */
export async function clearFavoritesWithCategory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(FAVORITES_WITH_CATEGORY_KEY);
    await AsyncStorage.removeItem(FAVORITES_STATIONS_KEY);
  } catch (error) {
    console.error("Error clearing favorites:", error);
    throw error;
  }
}
