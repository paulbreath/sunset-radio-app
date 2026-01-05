/**
 * 增强版音频播放器Hook
 * 支持4秒音频缓冲延迟和欢迎语播报
 */

import { useState, useEffect, useRef } from "react";
import { useAudioPlayer, setAudioModeAsync } from "expo-audio";
import type { RadioStation } from "@/types/radio";
import { getWelcomeMessage, getWelcomeAudioUri } from "@/lib/welcome-audio";

const BUFFER_DELAY = 8000; // 8秒缓冲延迟（经测试优化）

export function useBufferedAudioPlayer(station: RadioStation | null) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolume] = useState(1.0);
  const [welcomeMessage, setWelcomeMessage] = useState<string>("");
  const [welcomeAudioUri, setWelcomeAudioUri] = useState<string | null>(null);

  // 电台音频播放器
  const radioPlayer = useAudioPlayer(
    station?.url_resolved || station?.url || ""
  );
  
  // 欢迎语音频播放器
  const welcomePlayer = useAudioPlayer(welcomeAudioUri || "");
  
  // 缓冲定时器
  const bufferTimer = useRef<NodeJS.Timeout | null>(null);

  // 初始化音频模式
  useEffect(() => {
    const initAudio = async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
        });
      } catch (error) {
        console.error("Error setting audio mode:", error);
      }
    };

    initAudio();

    return () => {
      if (radioPlayer) {
        radioPlayer.pause();
        radioPlayer.release();
      }
      if (welcomePlayer) {
        welcomePlayer.pause();
        welcomePlayer.release();
      }
      if (bufferTimer.current) {
        clearTimeout(bufferTimer.current);
      }
    };
  }, []);

  // 设置音量
  useEffect(() => {
    if (radioPlayer) {
      radioPlayer.volume = volume;
    }
  }, [radioPlayer, volume]);

  // 加载欢迎语
  useEffect(() => {
    if (station) {
      // 设置欢迎语文本
      const message = getWelcomeMessage(station.name);
      setWelcomeMessage(message);
      
      // 加载欢迎语音频
      getWelcomeAudioUri().then((uri) => {
        setWelcomeAudioUri(uri);
      });
    }
  }, [station]);

  /**
   * 播放欢迎语音频
   */
  const playWelcomeAudio = async (): Promise<void> => {
    if (!welcomePlayer || !welcomeAudioUri) {
      // 如果没有欢迎语音频，使用延迟模拟
      return new Promise((resolve) => {
        setTimeout(resolve, BUFFER_DELAY);
      });
    }

    return new Promise((resolve) => {
      try {
        // 播放欢迎语
        welcomePlayer.play();
        
        // 监听播放完成（使用固定延迟，因为expo-audio可能没有完成事件）
        setTimeout(() => {
          welcomePlayer.pause();
          resolve();
        }, BUFFER_DELAY);
      } catch (error) {
        console.error("Error playing welcome audio:", error);
        // 出错时使用延迟
        setTimeout(resolve, BUFFER_DELAY);
      }
    });
  };

  /**
   * 播放电台（带缓冲和欢迎语）
   */
  const play = async () => {
    if (!radioPlayer || !station) {
      setError("没有可播放的电台");
      return;
    }

    try {
      setIsLoading(true);
      setIsBuffering(true);
      setError(null);

      // 1. 开始播放欢迎语（同时开始缓冲电台流）
      const welcomePromise = playWelcomeAudio();
      
      // 开始加载电台流（但不播放）
      Promise.resolve(radioPlayer.play()).then(() => {
        // 立即暂停，让其在后台缓冲
        radioPlayer.pause();
      }).catch(err => {
        console.error("Error buffering radio:", err);
      });

      // 2. 等待欢迎语播放完成（4秒）
      await welcomePromise;

      // 3. 此时电台流已缓冲了4秒，开始播放
      await radioPlayer.play();
      
      setIsBuffering(false);
      setIsPlaying(true);
      setIsLoading(false);
    } catch (err) {
      console.error("Error playing audio:", err);
      setError("播放失败，请重试");
      setIsPlaying(false);
      setIsBuffering(false);
      setIsLoading(false);
    }
  };

  /**
   * 暂停
   */
  const pause = async () => {
    if (!radioPlayer) return;

    try {
      await radioPlayer.pause();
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
    if (!radioPlayer) return;

    try {
      await radioPlayer.pause();
      radioPlayer.release();
      setIsPlaying(false);
      setIsBuffering(false);
    } catch (err) {
      console.error("Error stopping audio:", err);
    }
  };

  return {
    isPlaying,
    isLoading,
    isBuffering,
    error,
    volume,
    welcomeMessage,
    play,
    pause,
    togglePlayPause,
    changeVolume,
    stop,
    player: radioPlayer,
  };
}
