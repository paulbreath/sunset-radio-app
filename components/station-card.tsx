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
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View className="bg-surface rounded-2xl p-4 border border-border">
        {/* 电台名称 */}
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-lg font-semibold text-foreground flex-1" numberOfLines={1}>
            📻 {station.name}
          </Text>
          {isFavorite && (
            <Text className="text-lg">❤️</Text>
          )}
        </View>

        {/* 国家和语言 */}
        <View className="flex-row items-center gap-2 mb-2">
          <Text className="text-sm text-muted">
            🌍 {station.country || "未知"}
          </Text>
          {station.language && (
            <>
              <Text className="text-sm text-muted">|</Text>
              <Text className="text-sm text-muted">
                {station.language}
              </Text>
            </>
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
