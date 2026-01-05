/**
 * 收藏分类选择器组件
 */

import { useState } from "react";
import { Text, View, Pressable, Modal, ScrollView, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { DEFAULT_FAVORITE_CATEGORIES, type FavoriteCategory } from "@/types/favorite-category";

interface CategorySelectorProps {
  visible: boolean;
  onSelect: (categoryId: string) => void;
  onCancel: () => void;
}

export function CategorySelector({ visible, onSelect, onCancel }: CategorySelectorProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleCategoryPress = (category: FavoriteCategory) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedId(category.id);
  };

  const handleConfirm = () => {
    if (selectedId) {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      onSelect(selectedId);
      setSelectedId(null);
    }
  };

  const handleCancel = () => {
    setSelectedId(null);
    onCancel();
  };

  // 过滤掉"全部收藏"选项
  const categories = DEFAULT_FAVORITE_CATEGORIES.filter(c => c.id !== "all");

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <Pressable 
          className="flex-1" 
          onPress={handleCancel}
        />
        
        <View className="bg-background rounded-t-3xl p-6 max-h-[70%]">
          {/* 标题 */}
          <View className="mb-4">
            <Text className="text-2xl font-bold text-foreground mb-1">
              选择收藏分类
            </Text>
            <Text className="text-sm text-muted">
              将电台添加到指定分类
            </Text>
          </View>

          {/* 分类列表 */}
          <ScrollView 
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            <View className="flex-row flex-wrap gap-3">
              {categories.map((category) => {
                const isSelected = selectedId === category.id;
                return (
                  <Pressable
                    key={category.id}
                    onPress={() => handleCategoryPress(category)}
                    style={({ pressed }) => [
                      {
                        opacity: pressed ? 0.7 : 1,
                        transform: [{ scale: pressed ? 0.97 : 1 }],
                      },
                    ]}
                    className={`
                      w-[48%] p-4 rounded-2xl border-2
                      ${isSelected 
                        ? "bg-primary border-primary" 
                        : "bg-surface border-border"
                      }
                    `}
                  >
                    <Text className="text-3xl mb-2">{category.icon}</Text>
                    <Text 
                      className={`text-base font-semibold ${
                        isSelected ? "text-background" : "text-foreground"
                      }`}
                    >
                      {category.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          {/* 按钮 */}
          <View className="flex-row gap-3 mt-4">
            <Pressable
              onPress={handleCancel}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
              className="flex-1 py-4 rounded-full bg-surface items-center"
            >
              <Text className="text-foreground text-base font-semibold">
                取消
              </Text>
            </Pressable>

            <Pressable
              onPress={handleConfirm}
              disabled={!selectedId}
              style={({ pressed }) => [
                {
                  opacity: pressed || !selectedId ? 0.7 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
              className={`
                flex-1 py-4 rounded-full items-center
                ${selectedId ? "bg-primary" : "bg-surface"}
              `}
            >
              <Text 
                className={`text-base font-semibold ${
                  selectedId ? "text-background" : "text-muted"
                }`}
              >
                确认
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
