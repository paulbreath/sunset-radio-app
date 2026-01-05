/**
 * 播放器屏幕
 */

import { useState, useEffect } from "react";
import { Text, View, Pressable, ScrollView, Platform, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import * as Haptics from "expo-haptics";
import type { RadioStation } from "@/types/radio";
import { useEnhancedAudioPlayer } from "@/hooks/use-enhanced-audio-player";
import { 
  isFavoriteWithCategory, 
  addFavoriteWithCategory, 
  removeFavoriteWithCategory,
  getFavoriteCategory 
} from "@/lib/favorites-with-category";
import { CategorySelector } from "@/components/category-selector";
import { useWebSocketSubtitle } from "@/hooks/use-websocket-subtitle";
import { SubtitleDisplay } from "@/components/subtitle-display";

export default function PlayerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [station, setStation] = useState<RadioStation | null>(null);
  const [isFav, setIsFav] = useState(false);
  const [showCategorySelector, setShowCategorySelector] = useState(false);
  
  // 音频播放器（增强版，支持更多流媒体格式）
  const audioPlayer = useEnhancedAudioPlayer(station);
  
  // 实时字幕（使用WebSocket）
  const subtitle = useWebSocketSubtitle({
    streamUrl: station?.url_resolved || station?.url || "",
    sourceLang: station?.language || "en",
    enabled: audioPlayer.isPlaying,
  });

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
    // 返回首页
    router.push("/(tabs)");
  };

  if (!station) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#FF6B35" />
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
          <View className="flex-row items-center justify-between mb-8">
            <Pressable
              onPress={handleBack}
              style={({ pressed }) => [{ 
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.95 : 1 }],
                backgroundColor: "rgba(42, 45, 66, 0.6)",
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 100,
                borderWidth: 2,
                borderColor: "rgba(255, 255, 255, 0.2)",
              }]}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={{ fontSize: 20, marginRight: 8, color: "#ECEDEE" }}>←</Text>
                <Text style={{ color: "#ECEDEE", fontSize: 16, fontWeight: "bold" }}>首页</Text>
              </View>
            </Pressable>
            
            <Pressable
              onPress={handleToggleFavorite}
              style={({ pressed }) => [{ 
                opacity: pressed ? 0.7 : 1,
                transform: [{ scale: pressed ? 0.9 : 1 }]
              }]}
            >
              <Text className="text-4xl">{isFav ? "❤️" : "🤍"}</Text>
            </Pressable>
          </View>

          {/* 电台信息 */}
          <View className="items-center mb-10">
            <View className="w-48 h-48 rounded-3xl items-center justify-center mb-6" style={{
              backgroundColor: "#FF6B35",
              shadowColor: "#FF6B35",
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: 0.5,
              shadowRadius: 24,
              elevation: 16,
            }}>
              <View style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                borderRadius: 24,
                backgroundColor: "#FF8C69",
                opacity: 0.6,
              }} />
              <Text className="text-8xl" style={{ zIndex: 1 }}>🌅</Text>
            </View>
            
            <Text className="text-2xl font-bold text-foreground text-center mb-3 px-4" numberOfLines={2}>
              {station.name}
            </Text>
            
            <View className="flex-row items-center gap-2">
              <View className="bg-primary px-3 py-1.5 rounded-full">
                <Text className="text-xs font-bold text-white">🌍 {station.country || "Global"}</Text>
              </View>
              {station.language && (
                <View className="bg-surface px-3 py-1.5 rounded-full border border-border">
                  <Text className="text-xs font-semibold text-muted">{station.language}</Text>
                </View>
              )}
            </View>
          </View>

          {/* 播放控制 */}
          <View className="items-center mb-10">
            <Pressable
              onPress={handlePlayPause}
              style={({ pressed }) => [
                {
                  transform: [{ scale: pressed ? 0.9 : 1 }],
                  opacity: pressed ? 0.8 : 1,
                  shadowColor: "#FF6B35",
                  shadowOffset: { width: 0, height: 12 },
                  shadowOpacity: audioPlayer.isPlaying ? 0.7 : 0.4,
                  shadowRadius: 28,
                  elevation: 16,
                },
              ]}
            >
              <View className="w-32 h-32 rounded-full items-center justify-center" style={{
                backgroundColor: "#FF6B35",
              }}>
                <Text className="text-6xl">
                  {audioPlayer.isPlaying ? "⏸" : "▶️"}
                </Text>
              </View>
            </Pressable>
            
            <Text className="text-lg font-bold mt-6" style={{
              color: audioPlayer.isPlaying ? "#FF6B35" : "#9ca3af"
            }}>
              {audioPlayer.isLoading ? "Loading..." : audioPlayer.isPlaying ? "Playing" : "Tap to play"}
            </Text>
            
            {audioPlayer.error && (
              <View className="bg-error/10 px-4 py-2 rounded-full mt-3">
                <Text className="text-error text-sm">⚠️ {audioPlayer.error}</Text>
              </View>
            )}
          </View>

          {/* 实时字幕 */}
          <View className="mb-6" style={{ height: 300 }}>
            <SubtitleDisplay
              current={subtitle.currentSubtitle ? {
                id: subtitle.currentSubtitle.timestamp.toString(),
                original: subtitle.currentSubtitle.original,
                translation: subtitle.currentSubtitle.translated,
                timestamp: subtitle.currentSubtitle.timestamp,
                language: station?.language || "en",
              } : null}
              history={subtitle.subtitles.map(s => ({
                id: s.timestamp.toString(),
                original: s.original,
                translation: s.translated,
                timestamp: s.timestamp,
                language: station?.language || "en",
              }))}
              isLoading={!subtitle.isConnected && audioPlayer.isPlaying}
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
