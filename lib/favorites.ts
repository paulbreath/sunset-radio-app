/**
 * 收藏管理服务
 * 使用AsyncStorage本地存储
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import type { RadioStation, FavoriteStation } from "@/types/radio";

const FAVORITES_KEY = "@global_radio_favorites";
const FAVORITES_STATIONS_KEY = "@global_radio_favorites_stations";

/**
 * 获取所有收藏的电台ID
 */
export async function getFavoriteIds(): Promise<string[]> {
  try {
    const data = await AsyncStorage.getItem(FAVORITES_KEY);
    if (!data) return [];
    
    const favorites: FavoriteStation[] = JSON.parse(data);
    return favorites.map(f => f.stationuuid);
  } catch (error) {
    console.error("Error getting favorite IDs:", error);
    return [];
  }
}

/**
 * 获取所有收藏的电台详情
 */
export async function getFavoriteStations(): Promise<RadioStation[]> {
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
 * 添加收藏
 */
export async function addFavorite(station: RadioStation): Promise<void> {
  try {
    // 添加到ID列表
    const ids = await getFavoriteIds();
    if (ids.includes(station.stationuuid)) {
      return; // 已存在
    }
    
    const favorite: FavoriteStation = {
      stationuuid: station.stationuuid,
      addedAt: Date.now(),
    };
    
    const favorites = await getFavorites();
    favorites.push(favorite);
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    
    // 添加到详情列表
    const stations = await getFavoriteStations();
    stations.unshift(station); // 添加到开头
    await AsyncStorage.setItem(FAVORITES_STATIONS_KEY, JSON.stringify(stations));
  } catch (error) {
    console.error("Error adding favorite:", error);
    throw error;
  }
}

/**
 * 移除收藏
 */
export async function removeFavorite(stationId: string): Promise<void> {
  try {
    // 从ID列表移除
    const favorites = await getFavorites();
    const filtered = favorites.filter(f => f.stationuuid !== stationId);
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(filtered));
    
    // 从详情列表移除
    const stations = await getFavoriteStations();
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
export async function isFavorite(stationId: string): Promise<boolean> {
  const ids = await getFavoriteIds();
  return ids.includes(stationId);
}

/**
 * 切换收藏状态
 */
export async function toggleFavorite(station: RadioStation): Promise<boolean> {
  const isCurrentlyFavorite = await isFavorite(station.stationuuid);
  
  if (isCurrentlyFavorite) {
    await removeFavorite(station.stationuuid);
    return false;
  } else {
    await addFavorite(station);
    return true;
  }
}

/**
 * 获取所有收藏（内部使用）
 */
async function getFavorites(): Promise<FavoriteStation[]> {
  try {
    const data = await AsyncStorage.getItem(FAVORITES_KEY);
    if (!data) return [];
    
    return JSON.parse(data);
  } catch (error) {
    console.error("Error getting favorites:", error);
    return [];
  }
}

/**
 * 清空所有收藏
 */
export async function clearFavorites(): Promise<void> {
  try {
    await AsyncStorage.removeItem(FAVORITES_KEY);
    await AsyncStorage.removeItem(FAVORITES_STATIONS_KEY);
  } catch (error) {
    console.error("Error clearing favorites:", error);
    throw error;
  }
}
