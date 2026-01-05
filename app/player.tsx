/**
 * 播放器屏幕
 */

import { useState, useEffect } from "react";
import { Text, View, Pressable, ScrollView, Platform, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import * as Haptics from "expo-haptics";
import type { RadioStation } from "@/types/radio";
import { useBufferedAudioPlayer } from "@/hooks/use-buffered-audio-player";
import { 
  isFavoriteWithCategory, 
  addFavoriteWithCategory, 
  removeFavoriteWithCategory,
  getFavoriteCategory 
} from "@/lib/favorites-with-category";
import { CategorySelector } from "@/components/category-selector";
import { useRealtimeSubtitle } from "@/hooks/use-realtime-subtitle";
import { SubtitleDisplay } from "@/components/subtitle-display";

export default function PlayerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [station, setStation] = useState<RadioStation | null>(null);
  const [isFav, setIsFav] = useState(false);
  const [showCategorySelector, setShowCategorySelector] = useState(false);
  
  // 音频播放器（带缓冲和欢迎语）
  const audioPlayer = useBufferedAudioPlayer(station);
  
  // 实时字幕
  const subtitle = useRealtimeSubtitle(
    audioPlayer.isPlaying,
    station?.language
  );

  useEffect(() => {
    if (params.stationData && typeof params.stationData === "string") {
      try {
        const stationData = JSON.parse(params.stationData);
        setStation(stationData);
        
        // 检查是否已收藏
        isFavoriteWithCategory(stationData.stationuuid).then(setIsFav);
      } catch (error) {
        console.error("Error parsing station data:", error);
      }
    }
  }, [params]);

  const handlePlayPause = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    audioPlayer.togglePlayPause();
  };
  
  const handleToggleFavorite = async () => {
    if (!station) return;
    
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    if (isFav) {
      // 已收藏，直接移除
      await removeFavoriteWithCategory(station.stationuuid);
      setIsFav(false);
    } else {
      // 未收藏，显示分类选择器
      setShowCategorySelector(true);
    }
  };
  
  const handleCategorySelect = async (categoryId: string) => {
    if (!station) return;
    
    try {
      await addFavoriteWithCategory(station, categoryId);
      setIsFav(true);
      setShowCategorySelector(false);
      
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error("Error adding favorite:", error);
    }
  };
  
  const handleCategoryCancel = () => {
    setShowCategorySelector(false);
  };

  const handleBack = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
  };

  if (!station) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#0a7ea4" />
          <Text className="text-muted mt-4">加载中...</Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 p-6">
          {/* 返回按钮和收藏按钮 */}
          <View className="flex-row items-center justify-between mb-6">
            <Pressable
              onPress={handleBack}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
            >
              <View className="flex-row items-center">
                <Text className="text-2xl mr-2">←</Text>
                <Text className="text-foreground text-lg">返回</Text>
              </View>
            </Pressable>
            
            <Pressable
              onPress={handleToggleFavorite}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
            >
              <Text className="text-3xl">{isFav ? "❤️" : "🤍"}</Text>
            </Pressable>
          </View>

          {/* 电台信息 */}
          <View className="items-center mb-8">
            <View className="w-32 h-32 bg-surface rounded-full items-center justify-center mb-4 border-2 border-primary">
              <Text className="text-6xl">📻</Text>
            </View>
            
            <Text className="text-2xl font-bold text-foreground text-center mb-2">
              {station.name}
            </Text>
            
            <View className="flex-row items-center gap-2">
              <Text className="text-muted">🌍 {station.country || "未知"}</Text>
              {station.language && (
                <>
                  <Text className="text-muted">|</Text>
                  <Text className="text-muted">{station.language}</Text>
                </>
              )}
            </View>
          </View>

          {/* 播放控制 */}
          <View className="items-center mb-8">
            <Pressable
              onPress={handlePlayPause}
              style={({ pressed }) => [
                {
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View className="w-24 h-24 bg-primary rounded-full items-center justify-center">
                <Text className="text-5xl">
                  {audioPlayer.isPlaying ? "⏸" : "▶️"}
                </Text>
              </View>
            </Pressable>
            
            <Text className="text-muted mt-4">
              {audioPlayer.isLoading ? "加载中..." : audioPlayer.isPlaying ? "正在播放..." : "点击播放"}
            </Text>
            
            {audioPlayer.error && (
              <Text className="text-error mt-2">{audioPlayer.error}</Text>
            )}
          </View>

          {/* 实时字幕 */}
          <View className="mb-6" style={{ height: 300 }}>
            <SubtitleDisplay
              current={subtitle.current}
              history={subtitle.history}
              isLoading={subtitle.isLoading}
            />
          </View>

          {/* 电台详情 */}
          <View className="bg-surface rounded-2xl p-4 border border-border">
            <Text className="text-lg font-semibold text-foreground mb-3">
              电台详情
            </Text>
            
            <View className="gap-2">
              {station.bitrate > 0 && (
                <View className="flex-row justify-between">
                  <Text className="text-muted">比特率</Text>
                  <Text className="text-foreground">{station.bitrate}kbps</Text>
                </View>
              )}
              
              {station.codec && (
                <View className="flex-row justify-between">
                  <Text className="text-muted">编码格式</Text>
                  <Text className="text-foreground">{station.codec.toUpperCase()}</Text>
                </View>
              )}
              
              {station.votes > 0 && (
                <View className="flex-row justify-between">
                  <Text className="text-muted">投票数</Text>
                  <Text className="text-foreground">👍 {station.votes}</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
      
      {/* 分类选择器 */}
      <CategorySelector
        visible={showCategorySelector}
        onSelect={handleCategorySelect}
        onCancel={handleCategoryCancel}
      />
    </ScreenContainer>
  );
}
