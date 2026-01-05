/**
 * 字幕显示组件
 * 展示实时翻译的原文和译文
 */

import { Text, View, ScrollView } from "react-native";
import { useColors } from "@/hooks/use-colors";
import type { SubtitleItem } from "@/types/subtitle";

interface SubtitleDisplayProps {
  current: SubtitleItem | null;
  history: SubtitleItem[];
  isLoading?: boolean;
}

export function SubtitleDisplay({
  current,
  history,
  isLoading = false,
}: SubtitleDisplayProps) {
  const colors = useColors();

  return (
    <View className="flex-1 bg-surface rounded-2xl p-4">
      {/* 标题 */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-base font-semibold text-foreground">
          实时字幕
        </Text>
        {isLoading && (
          <View className="flex-row items-center gap-2">
            <View className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <Text className="text-xs text-muted">识别中...</Text>
          </View>
        )}
      </View>

      {/* 当前字幕 */}
      {current ? (
        <View className="mb-4 p-3 bg-background rounded-xl border border-border">
          {/* 原文 */}
          <View className="mb-2">
            <Text className="text-xs text-muted mb-1">原文</Text>
            <Text className="text-sm text-foreground leading-relaxed">
              {current.original}
            </Text>
          </View>

          {/* 译文 */}
          <View>
            <Text className="text-xs text-muted mb-1">译文</Text>
            <Text className="text-base text-foreground font-medium leading-relaxed">
              {current.translation}
            </Text>
          </View>
        </View>
      ) : (
        <View className="mb-4 p-4 bg-background rounded-xl border border-border items-center justify-center">
          <Text className="text-sm text-muted">
            {isLoading ? "正在识别音频..." : "开始播放后将显示字幕"}
          </Text>
        </View>
      )}

      {/* 历史字幕 */}
      {history.length > 0 && (
        <View className="flex-1">
          <Text className="text-xs text-muted mb-2">历史记录</Text>
          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
          >
            {history.map((item) => (
              <View
                key={item.id}
                className="mb-2 p-2 bg-background/50 rounded-lg"
              >
                <Text className="text-xs text-muted mb-1">
                  {new Date(item.timestamp).toLocaleTimeString()}
                </Text>
                <Text className="text-xs text-foreground/70 mb-1">
                  {item.original}
                </Text>
                <Text className="text-sm text-foreground">
                  {item.translation}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}
