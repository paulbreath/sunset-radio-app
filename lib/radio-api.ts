/**
 * Radio Browser API 客户端
 * 文档: https://api.radio-browser.info/
 */

import type { RadioStation, SearchFilters } from "@/types/radio";

const API_BASE_URL = "https://de1.api.radio-browser.info/json";
const REQUEST_TIMEOUT = 15000; // 15秒超时

/**
 * 带超时的fetch
 */
async function fetchWithTimeout(url: string, timeout = REQUEST_TIMEOUT) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'GlobalRadioApp/1.0',
      },
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

/**
 * 获取热门电台
 */
export async function getPopularStations(limit: number = 20): Promise<RadioStation[]> {
  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/stations/topvote/${limit}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data.filter((station: RadioStation) => 
      station.url_resolved && station.url_resolved.length > 0
    );
  } catch (error) {
    console.error("Error fetching popular stations:", error);
    return [];
  }
}

/**
 * 搜索电台
 */
export async function searchStations(
  filters: SearchFilters,
  limit: number = 50
): Promise<RadioStation[]> {
  try {
    const params = new URLSearchParams();
    
    if (filters.name) {
      params.append("name", filters.name);
    }
    if (filters.country) {
      params.append("countrycode", filters.country);
    }
    if (filters.language) {
      params.append("language", filters.language);
    }
    if (filters.tag) {
      params.append("tag", filters.tag);
    }
    
    params.append("limit", limit.toString());
    params.append("hidebroken", "true");
    params.append("order", "votes");
    params.append("reverse", "true");
    
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/stations/search?${params.toString()}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data.filter((station: RadioStation) => 
      station.url_resolved && station.url_resolved.length > 0
    );
  } catch (error) {
    console.error("Error searching stations:", error);
    return [];
  }
}

/**
 * 按国家获取电台
 */
export async function getStationsByCountry(
  countryCode: string,
  limit: number = 50
): Promise<RadioStation[]> {
  return searchStations({ country: countryCode }, limit);
}

/**
 * 按语言获取电台
 */
export async function getStationsByLanguage(
  language: string,
  limit: number = 50
): Promise<RadioStation[]> {
  return searchStations({ language }, limit);
}

/**
 * 获取所有国家列表
 */
export async function getCountries(): Promise<Array<{ name: string; code: string; stationcount: number }>> {
  try {
    const response = await fetch(`${API_BASE_URL}/countries`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data
      .filter((c: any) => c.stationcount > 0)
      .sort((a: any, b: any) => b.stationcount - a.stationcount);
  } catch (error) {
    console.error("Error fetching countries:", error);
    return [];
  }
}

/**
 * 获取所有语言列表
 */
export async function getLanguages(): Promise<Array<{ name: string; stationcount: number }>> {
  try {
    const response = await fetch(`${API_BASE_URL}/languages`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data
      .filter((l: any) => l.stationcount > 0)
      .sort((a: any, b: any) => b.stationcount - a.stationcount);
  } catch (error) {
    console.error("Error fetching languages:", error);
    return [];
  }
}

/**
 * 热门国家列表（预定义）
 */
export const POPULAR_COUNTRIES = [
  { code: "US", name: "美国", flag: "🇺🇸" },
  { code: "GB", name: "英国", flag: "🇬🇧" },
  { code: "JP", name: "日本", flag: "🇯🇵" },
  { code: "DE", name: "德国", flag: "🇩🇪" },
  { code: "FR", name: "法国", flag: "🇫🇷" },
  { code: "KR", name: "韩国", flag: "🇰🇷" },
  { code: "CN", name: "中国", flag: "🇨🇳" },
  { code: "ES", name: "西班牙", flag: "🇪🇸" },
];

/**
 * 热门语言列表（预定义）
 */
export const POPULAR_LANGUAGES = [
  { code: "english", name: "英语" },
  { code: "japanese", name: "日语" },
  { code: "chinese", name: "中文" },
  { code: "spanish", name: "西班牙语" },
  { code: "french", name: "法语" },
  { code: "german", name: "德语" },
  { code: "korean", name: "韩语" },
];
