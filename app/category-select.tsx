import { useState } from "react";
import { Text, View, Pressable, ScrollView, Platform } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { RADIO_CATEGORIES, type RadioCategory } from "@/types/category";
import { saveUserPreferences } from "@/lib/onboarding";

export default function CategorySelectScreen() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<RadioCategory | null>(null);

  const handleCategoryPress = (category: RadioCategory) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedCategory(category);
  };

  const handleNext = async () => {
    if (!selectedCategory) return;
    
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    // 保存用户选择的分类
    await saveUserPreferences({ selectedCategory: selectedCategory.id });
    
    router.push({
      pathname: "/country-select",
      params: {
        categoryId: selectedCategory.id,
        categoryName: selectedCategory.name,
        tags: JSON.stringify(selectedCategory.tags),
      },
    });
  };

  return (
    <View className="flex-1" style={{
      backgroundColor: "#1a1a2e",
    }}>
      <View style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 300,
        backgroundColor: "rgba(255,107,53,0.08)",
      }} />
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ padding: 24, paddingTop: 60, paddingBottom: 140, alignItems: "center" }}
      >
        {/* 标题 */}
        <View className="items-center mb-12">
          <View style={{
            shadowColor: "#FF6B35",
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.4,
            shadowRadius: 20,
            elevation: 12,
          }}>
            <Text className="text-7xl mb-4">🌅</Text>
          </View>
          <Text className="text-4xl font-bold text-foreground mb-3">
            Sunset Radio
          </Text>
          <Text className="text-xl font-semibold text-muted mb-2">
            Choose your interests
          </Text>
          <Text className="text-sm text-muted">
            Explore 30000+ stations worldwide
          </Text>
        </View>

        {/* 分类网格 */}
        <View className="flex-row flex-wrap gap-3">
          {RADIO_CATEGORIES.map((category) => {
            const isSelected = selectedCategory?.id === category.id;
            return (
              <Pressable
                key={category.id}
                onPress={() => handleCategoryPress(category)}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.8 : 1,
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                    shadowColor: isSelected ? "#FF6B35" : "transparent",
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: isSelected ? 0.5 : 0,
                    shadowRadius: isSelected ? 16 : 0,
                    elevation: isSelected ? 12 : 0,
                    width: "48%",
                  },
                ]}
                className={`
                  p-8 rounded-3xl border-2 items-center justify-center
                  ${isSelected 
                    ? "bg-primary border-primary" 
                    : "bg-surface border-border"
                  }
                `}
              >
                <Text className="text-7xl mb-4">{category.icon}</Text>
                <Text 
                  className={`text-base font-bold text-center ${
                    isSelected ? "text-white" : "text-foreground"
                  }`}
                >
                  {category.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* 底部按钮 */}
      {selectedCategory && (
        <View className="absolute bottom-0 left-0 right-0 px-6 pb-8 pt-4" style={{
          backgroundColor: "rgba(26,26,46,0.95)",
        }}>
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.85 : 1,
                transform: [{ scale: pressed ? 0.97 : 1 }],
                shadowColor: "#FF6B35",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.6,
                shadowRadius: 20,
                elevation: 16,
              },
            ]}
            className="bg-primary py-5 rounded-full items-center"
          >
            <Text className="text-white text-lg font-bold">
              Next: Choose Country →
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
