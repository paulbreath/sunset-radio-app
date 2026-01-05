/**
 * 电台卡片组件
 */

import { Text, View, Pressable, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import type { RadioStation } from "@/types/radio";
import { cn } from "@/lib/utils";

interface StationCardProps {
  station: RadioStation;
  onPress: (station: RadioStation) => void;
  isFavorite?: boolean;
}

export function StationCard({ station, onPress, isFavorite }: StationCardProps) {
  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress(station);
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.9 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <View className="bg-surface rounded-2xl p-5 border-2 border-border shadow-md">
        {/* 电台名称 */}
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-lg font-bold text-foreground flex-1" numberOfLines={1}>
            {station.name}
          </Text>
          <View className="flex-row items-center gap-2">
            {isFavorite && (
              <Text className="text-lg">❤️</Text>
            )}
            <View className="w-8 h-8 bg-primary rounded-full items-center justify-center">
              <Text style={{ fontSize: 14, color: "white" }}>▶️</Text>
            </View>
          </View>
        </View>

        {/* 国家和语言 */}
        <View className="flex-row items-center gap-2 mb-3">
          <View className="bg-primary/10 px-2.5 py-1 rounded-full">
            <Text className="text-xs font-semibold text-primary">
              🌍 {station.country || "未知"}
            </Text>
          </View>
          {station.language && (
            <View className="bg-surface px-2.5 py-1 rounded-full border border-border">
              <Text className="text-xs font-medium text-muted">
                {station.language}
              </Text>
            </View>
          )}
        </View>

        {/* 投票数和比特率 */}
        <View className="flex-row items-center gap-3">
          {station.votes > 0 && (
            <Text className="text-xs text-muted">
              👍 {station.votes}
            </Text>
          )}
          {station.bitrate > 0 && (
            <Text className="text-xs text-muted">
              🎵 {station.bitrate}kbps
            </Text>
          )}
          {station.codec && (
            <Text className="text-xs text-muted">
              {station.codec.toUpperCase()}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}
