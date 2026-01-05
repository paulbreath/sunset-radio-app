/**
 * 首次启动引导页面
 * 引导用户选择分类和国家
 */

import { useState, useEffect } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { markOnboardingCompleted, saveUserPreferences } from "@/lib/onboarding";

export default function OnboardingScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  // 自动跳转到分类选择页面
  useEffect(() => {
    const startOnboarding = async () => {
      setIsLoading(true);
      
      // 短暂延迟以显示欢迎信息
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      // 跳转到分类选择
      router.replace("/category-select");
      
      setIsLoading(false);
    };

    startOnboarding();
  }, []);

  return (
    <ScreenContainer className="items-center justify-center p-6">
      <View className="items-center gap-6">
        {/* Logo */}
        <View className="w-32 h-32 rounded-full bg-gradient-to-br from-yellow-400 to-pink-500 items-center justify-center">
          <Text className="text-6xl">📻</Text>
        </View>

        {/* 标题 */}
        <View className="items-center gap-2">
          <Text className="text-4xl font-bold text-foreground">Sunset Radio</Text>
          <Text className="text-lg text-muted text-center">
            倾听来自世界各地的声音
          </Text>
        </View>

        {/* 加载指示器 */}
        {isLoading && (
          <View className="mt-8">
            <ActivityIndicator size="large" color="#F59E0B" />
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}
