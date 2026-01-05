/**
 * 收藏屏幕
 */

import { useState, useEffect } from "react";
import { Text, View, FlatList, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { StationCard } from "@/components/station-card";
import { getFavoriteStations } from "@/lib/favorites";
import { useRouter } from "expo-router";
import type { RadioStation } from "@/types/radio";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";

export default function FavoritesScreen() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<RadioStation[]>([]);
  const [loading, setLoading] = useState(true);

  // 每次进入屏幕时刷新收藏列表
  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const stations = await getFavoriteStations();
      setFavorites(stations);
    } catch (error) {
      console.error("Error loading favorites:", error);
    } finally {
      setLoading(false);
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

  return (
    <ScreenContainer>
      <View className="flex-1">
        {/* 标题 */}
        <View className="px-6 pt-4 pb-4">
          <Text className="text-3xl font-bold text-foreground">我的收藏</Text>
          <Text className="text-sm text-muted mt-1">
            {favorites.length} 个收藏的电台
          </Text>
        </View>

        {/* 收藏列表 */}
        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#0a7ea4" />
            <Text className="text-muted mt-4">加载中...</Text>
          </View>
        ) : favorites.length === 0 ? (
          <View className="flex-1 items-center justify-center px-6">
            <Text className="text-6xl mb-4">❤️</Text>
            <Text className="text-foreground text-xl font-semibold mb-2">
              还没有收藏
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
