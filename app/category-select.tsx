import { useState } from "react";
import { Text, View, Pressable, ScrollView, Platform, FlatList } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";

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
        {/* 顶部标题区域 */}
        <View style={{ alignItems: "center", marginBottom: 48 }}>
          {/* 日落图标 - 强烈发光效果 */}
          <View style={{
            marginBottom: 24,
            shadowColor: "#FF6B35",
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.8,
            shadowRadius: 40,
            elevation: 20,
          }}>
            <View style={{
              width: 100,
              height: 100,
              backgroundColor: "#FF6B35",
              borderRadius: 16,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 4,
              borderColor: "white",
            }}>
              <Text style={{ fontSize: 60 }}>🌅</Text>
            </View>
          </View>

          <Text style={{
            fontSize: 48,
            fontWeight: "bold",
            color: "white",
            marginBottom: 12,
          }}>
            Sunset Radio
          </Text>
          <Text style={{
            fontSize: 22,
            fontWeight: "600",
            color: "#9BA1A6",
            marginBottom: 8,
          }}>
            Choose your interests
          </Text>
          <Text style={{
            fontSize: 14,
            color: "#687076",
          }}>
            Explore 30000+ stations worldwide
          </Text>
        </View>

        {/* 分类网格 - 2列布局 */}
        <FlatList
          data={RADIO_CATEGORIES}
          numColumns={2}
          scrollEnabled={false}
          columnWrapperStyle={{
            justifyContent: "space-between",
            marginBottom: 16,
          }}
          keyExtractor={(item) => item.id}
          renderItem={({ item: category }) => {
            const isSelected = selectedCategory?.id === category.id;
            return (
              <Pressable
                onPress={() => handleCategoryPress(category)}
                style={({ pressed }) => [
                  {
                    width: "48%",
                    height: 140,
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
                <Text style={{ fontSize: 70, marginBottom: 8 }}>
                  {category.icon}
                </Text>
                <Text style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "white",
                }}>
                  {category.name}
                </Text>
              </Pressable>
            );
          }}
        />
      </ScrollView>

      {/* 底部按钮 */}
      {selectedCategory && (
        <View style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          paddingHorizontal: 24,
          paddingBottom: 40,
          paddingTop: 20,
          backgroundColor: "rgba(26, 26, 46, 0.95)",
        }}>
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [
              {
                backgroundColor: "#FF6B35",
                paddingVertical: 20,
                borderRadius: 50,
                alignItems: "center",
                opacity: pressed ? 0.85 : 1,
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
              Next: Choose Country →
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
