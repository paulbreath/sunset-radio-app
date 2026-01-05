/**
 * 首次启动引导服务
 * 管理用户的首次启动状态和偏好设置
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

const ONBOARDING_KEY = "@onboarding_completed";
const USER_PREFERENCES_KEY = "@user_preferences";

export interface UserPreferences {
  selectedCategory?: string;
  selectedCountry?: string;
  completedAt?: number;
}

/**
 * 检查用户是否完成了首次引导
 */
export async function hasCompletedOnboarding(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_KEY);
    return value === "true";
  } catch (error) {
    console.error("Error checking onboarding status:", error);
    return false;
  }
}

/**
 * 标记首次引导为已完成
 */
export async function markOnboardingCompleted(): Promise<void> {
  try {
    await AsyncStorage.setItem(ONBOARDING_KEY, "true");
  } catch (error) {
    console.error("Error marking onboarding completed:", error);
  }
}

/**
 * 保存用户偏好设置
 */
export async function saveUserPreferences(preferences: UserPreferences): Promise<void> {
  try {
    const data = {
      ...preferences,
      completedAt: Date.now(),
    };
    await AsyncStorage.setItem(USER_PREFERENCES_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving user preferences:", error);
  }
}

/**
 * 获取用户偏好设置
 */
export async function getUserPreferences(): Promise<UserPreferences | null> {
  try {
    const value = await AsyncStorage.getItem(USER_PREFERENCES_KEY);
    if (value) {
      return JSON.parse(value);
    }
    return null;
  } catch (error) {
    console.error("Error getting user preferences:", error);
    return null;
  }
}

/**
 * 重置首次引导状态（用于测试）
 */
export async function resetOnboarding(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([ONBOARDING_KEY, USER_PREFERENCES_KEY]);
  } catch (error) {
    console.error("Error resetting onboarding:", error);
  }
}
