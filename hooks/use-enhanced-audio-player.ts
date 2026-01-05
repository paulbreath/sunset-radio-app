/**
 * 增强版音频播放器Hook
 * 使用expo-av的Audio.Sound，支持更多流媒体格式
 */

import { useState, useEffect, useRef } from "react";
import { Audio } from "expo-av";
import type { RadioStation } from "@/types/radio";

export function useEnhancedAudioPlayer(station: RadioStation | null) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);

  // 初始化音频模式
  useEffect(() => {
    const initAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
          shouldDuckAndroid: true,
        });
      } catch (error) {
        console.error("Error setting audio mode:", error);
      }
    };

    initAudio();

    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  /**
   * 播放电台
   */
  const play = async () => {
    if (!station) {
      setError("没有可播放的电台");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // 如果已有音频，先卸载
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }

      // 使用url_resolved或url
      const streamUrl = station.url_resolved || station.url;
      
      console.log("Playing radio:", station.name, streamUrl);

      // 创建新的Sound对象，添加HTTP headers支持更多电台
      const { sound } = await Audio.Sound.createAsync(
        { 
          uri: streamUrl,
          headers: {
            'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15',
            'Accept': '*/*',
            'Connection': 'keep-alive'
          }
        },
        { shouldPlay: true, isLooping: false },
        (status: any) => {
          if (status.isLoaded) {
            if (status.isPlaying) {
              setIsPlaying(true);
              setIsLoading(false);
            } else {
              setIsPlaying(false);
            }
            
            if (status.error) {
              console.error("Playback error:", status.error);
              setError("播放失败，请重试");
              setIsLoading(false);
            }
          }
        }
      );

      soundRef.current = sound;
      setIsPlaying(true);
      setIsLoading(false);
    } catch (err) {
      console.error("Error playing radio:", err);
      setError("播放失败，请检查网络连接");
      setIsPlaying(false);
      setIsLoading(false);
    }
  };

  /**
   * 暂停
   */
  const pause = async () => {
    if (!soundRef.current) return;

    try {
      await soundRef.current.pauseAsync();
      setIsPlaying(false);
    } catch (err) {
      console.error("Error pausing radio:", err);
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
   * 停止播放
   */
  const stop = async () => {
    if (!soundRef.current) return;

    try {
      await soundRef.current.stopAsync();
      await soundRef.current.unloadAsync();
      soundRef.current = null;
      setIsPlaying(false);
      setIsLoading(false);
    } catch (err) {
      console.error("Error stopping radio:", err);
    }
  };

  return {
    isPlaying,
    isLoading,
    error,
    play,
    pause,
    togglePlayPause,
    stop,
  };
}
