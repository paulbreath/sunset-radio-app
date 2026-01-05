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
import { toggleFavorite, isFavorite } from "@/lib/favorites";

export default function PlayerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [station, setStation] = useState<RadioStation | null>(null);
  const [isFav, setIsFav] = useState(false);
  
  // 音频播放器（带缓冲和欢迎语）
  const audioPlayer = useBufferedAudioPlayer(station);

  useEffect(() => {
    if (params.stationData && typeof params.stationData === "string") {
      try {
        const stationData = JSON.parse(params.stationData);
        setStation(stationData);
        
        // 检查是否已收藏
        isFavorite(stationData.stationuuid).then(setIsFav);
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
    
    const newIsFav = await toggleFavorite(station);
    setIsFav(newIsFav);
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

          {/* 实时转录区域 */}
          <View className="bg-surface rounded-2xl p-4 border border-border mb-6">
            <Text className="text-lg font-semibold text-foreground mb-3">
              实时转录
            </Text>
            
            {audioPlayer.isPlaying ? (
              <View className="gap-4">
                <View>
                  <Text className="text-xs text-muted mb-1">原文</Text>
                  <Text className="text-foreground">
                    等待音频流...
                  </Text>
                </View>
                
                <View className="h-px bg-border" />
                
                <View>
                  <Text className="text-xs text-muted mb-1">译文</Text>
                  <Text className="text-foreground">
                    等待翻译...
                  </Text>
                </View>
              </View>
            ) : (
              <Text className="text-muted text-center py-4">
                开始播放后将显示实时转录和翻译
              </Text>
            )}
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
    </ScreenContainer>
  );
}
