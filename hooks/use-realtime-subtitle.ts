/**
 * 实时字幕Hook
 * 处理音频录制、识别和翻译
 */

import { useState, useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc";
import type { SubtitleItem, SubtitleState } from "@/types/subtitle";

// 注意：由于移动端限制，这里使用模拟实现
// 实际生产环境需要：
// 1. 使用expo-av录制电台音频
// 2. 将音频发送到后端进行ASR
// 3. 后端调用Whisper API识别
// 4. 调用翻译API
// 5. 返回结果到前端

const SEGMENT_DURATION = 3000; // 3秒录制一段

export function useRealtimeSubtitle(isPlaying: boolean, stationLanguage?: string) {
  const [subtitleState, setSubtitleState] = useState<SubtitleState>({
    current: null,
    history: [],
    isLoading: false,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const translationMutation = trpc.translation.translate.useMutation();

  // 模拟音频识别和翻译
  const processAudioSegment = async () => {
    setSubtitleState((prev) => ({ ...prev, isLoading: true }));

    try {
      // 模拟ASR识别结果（实际应该从后端获取）
      const mockOriginalTexts = [
        "こんにちは、今日はいい天気ですね。",
        "素晴らしい音楽をお届けします。",
        "次の曲は、ベートーヴェンの交響曲です。",
        "皆さん、お楽しみください。",
        "これからニュースをお伝えします。",
      ];

      const randomText =
        mockOriginalTexts[Math.floor(Math.random() * mockOriginalTexts.length)];

      // 调用翻译API
      const result = await translationMutation.mutateAsync({
        text: randomText,
        sourceLang: stationLanguage || "ja",
        targetLang: "zh",
      });

      if (result.success) {
        const newSubtitle: SubtitleItem = {
          id: Date.now().toString(),
          timestamp: Date.now(),
          original: result.original,
          translation: result.translation,
          language: result.sourceLang || "auto",
        };

        setSubtitleState((prev) => ({
          current: newSubtitle,
          history: [newSubtitle, ...prev.history].slice(0, 10), // 保留最近10条
          isLoading: false,
        }));
      }
    } catch (error) {
      console.error("Subtitle processing error:", error);
      setSubtitleState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  // 开始/停止字幕处理
  useEffect(() => {
    if (isPlaying) {
      // 立即处理第一段
      processAudioSegment();

      // 每3秒处理一段
      intervalRef.current = setInterval(() => {
        processAudioSegment();
      }, SEGMENT_DURATION);
    } else {
      // 停止处理
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, stationLanguage]);

  const clearHistory = () => {
    setSubtitleState({
      current: null,
      history: [],
      isLoading: false,
    });
  };

  return {
    ...subtitleState,
    clearHistory,
  };
}
