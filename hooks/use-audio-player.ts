/**
 * 音频播放器Hook
 * 使用expo-audio播放网络电台流
 */

import { useState, useEffect, useRef } from "react";
import { useAudioPlayer, setAudioModeAsync } from "expo-audio";
import type { RadioStation } from "@/types/radio";

export function useAudioPlayerHook(station: RadioStation | null) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolume] = useState(1.0);

  // 创建音频播放器
  const player = useAudioPlayer(
    station?.url_resolved || station?.url || ""
  );

  // 初始化音频模式
  useEffect(() => {
    const initAudio = async () => {
      try {
        // 允许在iOS静音模式下播放
        await setAudioModeAsync({
          playsInSilentMode: true,
        });
      } catch (error) {
        console.error("Error setting audio mode:", error);
      }
    };

    initAudio();

    // 清理
    return () => {
      if (player) {
        player.pause();
        player.release();
      }
    };
  }, []);

  // 监听播放器状态
  useEffect(() => {
    if (!player) return;

    // 设置音量
    player.volume = volume;
  }, [player, volume]);

  /**
   * 播放
   */
  const play = async () => {
    if (!player || !station) {
      setError("没有可播放的电台");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      await player.play();
      setIsPlaying(true);
    } catch (err) {
      console.error("Error playing audio:", err);
      setError("播放失败，请重试");
      setIsPlaying(false);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 暂停
   */
  const pause = async () => {
    if (!player) return;

    try {
      await player.pause();
      setIsPlaying(false);
    } catch (err) {
      console.error("Error pausing audio:", err);
    }
  };

  /**
   * 切换播放/暂停
   */
  const togglePlayPause = async () => {
    if (isPlaying) {
      await pause();
    } else {
      await play();
    }
  };

  /**
   * 设置音量 (0-1)
   */
  const changeVolume = (newVolume: number) => {
    const clampedVolume = Math.max(0, Math.min(1, newVolume));
    setVolume(clampedVolume);
  };

  /**
   * 停止播放并释放资源
   */
  const stop = async () => {
    if (!player) return;

    try {
      await player.pause();
      player.release();
      setIsPlaying(false);
    } catch (err) {
      console.error("Error stopping audio:", err);
    }
  };

  return {
    isPlaying,
    isLoading,
    error,
    volume,
    play,
    pause,
    togglePlayPause,
    changeVolume,
    stop,
    player,
  };
}
