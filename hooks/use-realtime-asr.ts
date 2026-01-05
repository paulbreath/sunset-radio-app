/**
 * 实时ASR Hook
 * 集成真实的Whisper ASR服务
 */

import { useState, useEffect, useRef } from "react";
import {
  useAudioRecorder,
  RecordingPresets,
  useAudioRecorderState,
} from "expo-audio";
import {
  requestRecordingPermissions,
  setupAudioMode,
  uploadAudioForASR,
  translateText,
} from "@/services/audio-recorder";
import type { SubtitleItem, SubtitleState } from "@/types/subtitle";

const SEGMENT_DURATION = 3000; // 3秒录制一段

export function useRealtimeASR(isPlaying: boolean, stationLanguage?: string) {
  const [subtitleState, setSubtitleState] = useState<SubtitleState>({
    current: null,
    history: [],
    isLoading: false,
  });

  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isInitialized = useRef(false);

  // 初始化录音权限和音频模式
  useEffect(() => {
    const initialize = async () => {
      try {
        const hasPermission = await requestRecordingPermissions();
        if (!hasPermission) {
          console.error("Recording permission denied");
          return;
        }

        await setupAudioMode();
        isInitialized.current = true;
      } catch (error) {
        console.error("Error initializing audio recorder:", error);
      }
    };

    initialize();
  }, []);

  // 处理音频段：录制 → ASR → 翻译
  const processAudioSegment = async () => {
    if (!isInitialized.current) {
      console.log("Audio recorder not initialized");
      return;
    }

    try {
      setSubtitleState((prev) => ({ ...prev, isLoading: true }));

      // 开始录制
      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();

      // 录制3秒
      await new Promise((resolve) => setTimeout(resolve, SEGMENT_DURATION));

      // 停止录制
      await audioRecorder.stop();

      const audioUri = audioRecorder.uri;
      if (!audioUri) {
        console.error("No audio URI after recording");
        setSubtitleState((prev) => ({ ...prev, isLoading: false }));
        return;
      }

      // 上传到ASR API
      const asrResult = await uploadAudioForASR(audioUri, stationLanguage);

      // 如果识别结果太短，跳过（可能是静音或音乐）
      if (!asrResult.text || asrResult.text.trim().length < 5) {
        console.log("ASR result too short, skipping");
        setSubtitleState((prev) => ({ ...prev, isLoading: false }));
        return;
      }

      // 翻译
      const translationResult = await translateText(
        asrResult.text,
        asrResult.language,
        "zh"
      );

      // 创建字幕项
      const newSubtitle: SubtitleItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        original: translationResult.original,
        translation: translationResult.translation,
        language: asrResult.language,
      };

      setSubtitleState((prev) => ({
        current: newSubtitle,
        history: [newSubtitle, ...prev.history].slice(0, 10), // 保留最近10条
        isLoading: false,
      }));
    } catch (error) {
      console.error("Error processing audio segment:", error);
      setSubtitleState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  // 开始/停止字幕处理
  useEffect(() => {
    if (isPlaying && isInitialized.current) {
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

      // 停止录音（如果正在录音）
      if (recorderState.isRecording) {
        audioRecorder.stop().catch(console.error);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (recorderState.isRecording) {
        audioRecorder.stop().catch(console.error);
      }
    };
  }, [isPlaying, stationLanguage]);

  return subtitleState;
}
