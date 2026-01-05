/**
 * 实时字幕Hook
 * 注意：由于移动端音频录制的复杂性，当前版本使用模拟ASR配合真实翻译API
 * 完整的ASR集成需要：
 * 1. 配置expo-audio录音权限
 * 2. 实现音频流录制
 * 3. 将音频上传到后端
 * 4. 后端调用Whisper API
 */

import { useState, useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc";
import type { SubtitleItem, SubtitleState } from "@/types/subtitle";

const SEGMENT_DURATION = 3000; // 3秒处理一段

// 模拟不同语言的ASR结果
const mockASRResults: Record<string, string[]> = {
  japanese: [
    "こんにちは、今日はいい天気ですね。",
    "素晴らしい音楽をお届けします。",
    "次の曲は、ベートーヴェンの交響曲です。",
    "皆さん、お楽しみください。",
    "これからニュースをお伝えします。",
  ],
  english: [
    "Welcome to our radio station.",
    "Here's the latest news from around the world.",
    "Now playing your favorite music.",
    "Stay tuned for more updates.",
    "Thank you for listening.",
  ],
  german: [
    "Willkommen bei unserem Radiosender.",
    "Hier sind die neuesten Nachrichten.",
    "Jetzt spielt Ihre Lieblingsmusik.",
    "Bleiben Sie dran für weitere Updates.",
    "Vielen Dank fürs Zuhören.",
  ],
};

export function useRealtimeSubtitle(isPlaying: boolean, stationLanguage?: string) {
  const [subtitleState, setSubtitleState] = useState<SubtitleState>({
    current: null,
    history: [],
    isLoading: false,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const translationMutation = trpc.translation.translate.useMutation();

  // 处理音频段：模拟ASR + 真实翻译
  const processAudioSegment = async () => {
    setSubtitleState((prev) => ({ ...prev, isLoading: true }));

    try {
      // 模拟ASR识别结果
      const langKey = stationLanguage?.toLowerCase() || "english";
      const mockTexts = mockASRResults[langKey] || mockASRResults.english;
      const randomText = mockTexts[Math.floor(Math.random() * mockTexts.length)];

      // 调用真实的翻译API
      const result = await translationMutation.mutateAsync({
        text: randomText,
        sourceLang: stationLanguage || "en",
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
      // 停止定时器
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

  return subtitleState;
}
