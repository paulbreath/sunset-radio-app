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
    <ScreenContainer className="bg-background">
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ padding: 24, paddingBottom: 120 }}
      >
        {/* 标题 */}
        <View className="mb-10">
          <Text className="text-5xl mb-4">🌅</Text>
          <Text className="text-4xl font-bold text-foreground mb-3">
            Sunset Radio
          </Text>
          <Text className="text-lg text-muted mb-2">
            选择您感兴趣的内容
          </Text>
          <Text className="text-sm text-muted">
            🌍 探索来自世界各地的30000+电台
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
                    opacity: pressed ? 0.7 : 1,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                    shadowColor: isSelected ? "#FF6B35" : "transparent",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                    elevation: isSelected ? 8 : 0,
                  },
                ]}
                className={`
                  w-[48%] p-6 rounded-2xl border-2
                  ${isSelected 
                    ? "bg-primary border-primary" 
                    : "bg-surface border-border"
                  }
                `}
              >
                <Text className="text-5xl mb-4">{category.icon}</Text>
                <Text 
                  className={`text-base font-bold ${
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
        <View className="absolute bottom-0 left-0 right-0 p-6 bg-background border-t border-border">
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.97 : 1 }],
                shadowColor: "#FF6B35",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.4,
                shadowRadius: 12,
                elevation: 8,
              },
            ]}
            className="bg-primary py-4 rounded-full items-center"
          >
            <Text className="text-white text-lg font-bold">
              下一步：选择国家 →
            </Text>
          </Pressable>
        </View>
      )}
    </ScreenContainer>
  );
}
