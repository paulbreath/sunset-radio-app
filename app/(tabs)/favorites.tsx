/**
 * 收藏屏幕 - 支持分类管理
 */

import { useState, useEffect, useCallback } from "react";
import { Text, View, FlatList, ActivityIndicator, Pressable, ScrollView, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { StationCard } from "@/components/station-card";
import { 
  getFavoritesByCategory, 
  getFavoriteCounts 
} from "@/lib/favorites-with-category";
import { useRouter } from "expo-router";
import type { RadioStation } from "@/types/radio";
import { useFocusEffect } from "@react-navigation/native";
import { DEFAULT_FAVORITE_CATEGORIES, type FavoriteCategory } from "@/types/favorite-category";

export default function FavoritesScreen() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<RadioStation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});

  // 每次进入屏幕时刷新收藏列表
  useFocusEffect(
    useCallback(() => {
      loadFavorites();
      loadCounts();
    }, [selectedCategory])
  );

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const stations = await getFavoritesByCategory(selectedCategory);
      setFavorites(stations);
    } catch (error) {
      console.error("Error loading favorites:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadCounts = async () => {
    try {
      const counts = await getFavoriteCounts();
      setCategoryCounts(counts);
    } catch (error) {
      console.error("Error loading counts:", error);
    }
  };

  const handleStationPress = (station: RadioStation) => {
    router.push({
      pathname: "/player",
      params: {
        stationData: JSON.stringify(station),
      },
    });
  };

  const handleCategoryPress = (categoryId: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedCategory(categoryId);
  };

  const selectedCategoryData = DEFAULT_FAVORITE_CATEGORIES.find(c => c.id === selectedCategory);
  const totalCount = categoryCounts[selectedCategory] || 0;

  return (
    <ScreenContainer>
      <View className="flex-1">
        {/* 标题 */}
        <View className="px-6 pt-4 pb-2">
          <Text className="text-3xl font-bold text-foreground">我的收藏</Text>
          <Text className="text-sm text-muted mt-1">
            {totalCount} 个收藏的电台
          </Text>
        </View>

        {/* 分类标签 */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          className="px-6 py-3"
          contentContainerStyle={{ gap: 8 }}
        >
          {DEFAULT_FAVORITE_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category.id;
            const count = categoryCounts[category.id] || 0;
            
            return (
              <Pressable
                key={category.id}
                onPress={() => handleCategoryPress(category.id)}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.7 : 1,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                  },
                ]}
                className={`
                  px-4 py-2 rounded-full flex-row items-center gap-2
                  ${isSelected 
                    ? "bg-primary" 
                    : "bg-surface border border-border"
                  }
                `}
              >
                <Text className="text-base">{category.icon}</Text>
                <Text 
                  className={`text-sm font-medium ${
                    isSelected ? "text-background" : "text-foreground"
                  }`}
                >
                  {category.name}
                </Text>
                {count > 0 && (
                  <View 
                    className={`
                      px-2 py-0.5 rounded-full
                      ${isSelected ? "bg-background/20" : "bg-primary/20"}
                    `}
                  >
                    <Text 
                      className={`text-xs font-semibold ${
                        isSelected ? "text-background" : "text-primary"
                      }`}
                    >
                      {count}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* 收藏列表 */}
        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#0a7ea4" />
            <Text className="text-muted mt-4">加载中...</Text>
          </View>
        ) : favorites.length === 0 ? (
          <View className="flex-1 items-center justify-center px-6">
            <Text className="text-6xl mb-4">{selectedCategoryData?.icon || "❤️"}</Text>
            <Text className="text-foreground text-xl font-semibold mb-2">
              {selectedCategory === "all" ? "还没有收藏" : `还没有${selectedCategoryData?.name}`}
            </Text>
            <Text className="text-muted text-center">
              在播放器中点击收藏按钮添加喜欢的电台
            </Text>
          </View>
        ) : (
          <FlatList
            data={favorites}
            keyExtractor={(item) => item.stationuuid}
            renderItem={({ item }) => (
              <View className="px-6 mb-3">
                <StationCard
                  station={item}
                  onPress={handleStationPress}
                  isFavorite={true}
                />
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>
    </ScreenContainer>
  );
}
