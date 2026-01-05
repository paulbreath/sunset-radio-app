import { useState } from "react";
import { Text, View, Pressable, ScrollView, Platform } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { POPULAR_COUNTRIES_EXTENDED, type Country } from "@/types/category";
import { saveUserPreferences, markOnboardingCompleted, getUserPreferences } from "@/lib/onboarding";

export default function CountrySelectScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    categoryId: string;
    categoryName: string;
    tags: string;
  }>();
  
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);

  const handleCountryPress = (country: Country) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedCountry(country);
  };

  const handleNext = async () => {
    if (!selectedCountry) return;
    
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    // 获取已保存的分类偏好
    const prefs = await getUserPreferences();
    
    // 保存完整的用户偏好
    await saveUserPreferences({
      selectedCategory: prefs?.selectedCategory || params.categoryId,
      selectedCountry: selectedCountry.code,
    });
    
    // 标记引导已完成
    await markOnboardingCompleted();
    
    // 跳转到首页并传递筛选参数
    router.replace({
      pathname: "/(tabs)",
      params: {
        categoryId: params.categoryId,
        categoryName: params.categoryName,
        tags: params.tags,
        countryCode: selectedCountry.code,
        countryName: selectedCountry.name,
      },
    });
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ padding: 24, paddingBottom: 120 }}
      >
        {/* 返回按钮 */}
        <Pressable
          onPress={handleBack}
          style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
          className="mb-4"
        >
          <Text className="text-primary text-base">← 返回</Text>
        </Pressable>

        {/* 标题 */}
        <View className="mb-8">
          <Text className="text-3xl font-bold text-foreground mb-2">
            选择国家或地区
          </Text>
          <Text className="text-base text-muted">
            已选择：{params.categoryName}
          </Text>
        </View>

        {/* 国家网格 */}
        <View className="flex-row flex-wrap gap-3">
          {POPULAR_COUNTRIES_EXTENDED.map((country) => {
            const isSelected = selectedCountry?.code === country.code;
            return (
              <Pressable
                key={country.code}
                onPress={() => handleCountryPress(country)}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.7 : 1,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                  },
                ]}
                className={`
                  w-[31%] p-4 rounded-xl border-2
                  ${isSelected 
                    ? "bg-primary border-primary" 
                    : "bg-surface border-border"
                  }
                `}
              >
                <Text className="text-3xl mb-2 text-center">{country.flag}</Text>
                <Text 
                  className={`text-sm font-medium text-center ${
                    isSelected ? "text-background" : "text-foreground"
                  }`}
                >
                  {country.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* 底部按钮 */}
      {selectedCountry && (
        <View className="absolute bottom-0 left-0 right-0 p-6 bg-background border-t border-border">
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.97 : 1 }],
              },
            ]}
            className="bg-primary py-4 rounded-full items-center"
          >
            <Text className="text-background text-lg font-semibold">
              开始探索电台
            </Text>
          </Pressable>
        </View>
      )}
    </ScreenContainer>
  );
}
