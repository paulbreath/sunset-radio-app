import { useState } from "react";
import { Text, View, Pressable, ScrollView, Platform, FlatList } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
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
    <View style={{ flex: 1, backgroundColor: "#1a1a2e" }}>
      {/* 顶部橙色光晕背景 */}
      <View style={{
        position: "absolute",
        top: -100,
        left: "50%",
        marginLeft: -200,
        width: 400,
        height: 400,
        backgroundColor: "#FF6B35",
        opacity: 0.15,
        borderRadius: 200,
      }} />

      <ScrollView 
        contentContainerStyle={{ 
          paddingHorizontal: 24,
          paddingTop: 80,
          paddingBottom: 160,
        }}
      >
        {/* 返回按钮 */}
        <Pressable
          onPress={handleBack}
          style={({ pressed }) => [{ 
            opacity: pressed ? 0.6 : 1,
            marginBottom: 32,
          }]}
        >
          <Text style={{ 
            color: "#FF6B35", 
            fontSize: 18,
            fontWeight: "600",
          }}>
            ← 返回
          </Text>
        </Pressable>

        {/* 顶部标题区域 */}
        <View style={{ alignItems: "center", marginBottom: 48 }}>
          {/* 日落图标 */}
          <View style={{
            width: 120,
            height: 120,
            borderRadius: 24,
            backgroundColor: "#FF6B35",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 24,
            borderWidth: 4,
            borderColor: "white",
            shadowColor: "#FF6B35",
            shadowOffset: { width: 0, height: 12 },
            shadowOpacity: 0.8,
            shadowRadius: 40,
            elevation: 25,
          }}>
            <Text style={{ fontSize: 70 }}>🌅</Text>
          </View>

          <Text style={{
            fontSize: 42,
            fontWeight: "bold",
            color: "white",
            marginBottom: 12,
            textAlign: "center",
          }}>
            Sunset Radio
          </Text>

          <Text style={{
            fontSize: 22,
            color: "#9BA1A6",
            marginBottom: 8,
            textAlign: "center",
          }}>
            Choose your country
          </Text>

          <Text style={{
            fontSize: 16,
            color: "#687076",
            textAlign: "center",
          }}>
            已选择：{params.categoryName}
          </Text>
        </View>

        {/* 国家网格 - 2列布局 */}
        <FlatList
          data={POPULAR_COUNTRIES_EXTENDED}
          numColumns={2}
          scrollEnabled={false}
          columnWrapperStyle={{
            justifyContent: "space-between",
            marginBottom: 16,
          }}
          keyExtractor={(item) => item.code}
          renderItem={({ item: country }) => {
            const isSelected = selectedCountry?.code === country.code;
            return (
              <Pressable
                onPress={() => handleCountryPress(country)}
                style={({ pressed }) => [
                  {
                    width: "48%",
                    height: 120,
                    borderRadius: 24,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 2,
                    opacity: pressed ? 0.8 : 1,
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                  },
                  isSelected ? {
                    backgroundColor: "#FF6B35",
                    borderColor: "#FF6B35",
                    shadowColor: "#FF6B35",
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: 0.7,
                    shadowRadius: 30,
                    elevation: 20,
                  } : {
                    backgroundColor: "rgba(42, 45, 66, 0.6)",
                    borderColor: "rgba(255, 255, 255, 0.2)",
                  },
                ]}
              >
                <Text style={{ fontSize: 50, marginBottom: 8 }}>
                  {country.flag}
                </Text>
                <Text style={{
                  fontSize: 16,
                  fontWeight: "bold",
                  color: "white",
                  textAlign: "center",
                }}>
                  {country.name}
                </Text>
              </Pressable>
            );
          }}
        />
      </ScrollView>

      {/* 底部按钮 */}
      {selectedCountry && (
        <View style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: 24,
          backgroundColor: "transparent",
        }}>
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [
              {
                backgroundColor: "#FF6B35",
                paddingVertical: 20,
                borderRadius: 100,
                alignItems: "center",
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.97 : 1 }],
                shadowColor: "#FF6B35",
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.7,
                shadowRadius: 30,
                elevation: 20,
              },
            ]}
          >
            <Text style={{
              color: "white",
              fontSize: 20,
              fontWeight: "bold",
            }}>
              开始探索电台 →
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
