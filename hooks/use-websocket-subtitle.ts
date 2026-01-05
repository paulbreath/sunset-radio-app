/**
 * WebSocket实时字幕Hook
 * 连接后端WebSocket服务，接收实时翻译字幕
 */

import { useEffect, useRef, useState } from 'react';
import Constants from 'expo-constants';

interface Subtitle {
  original: string;
  translated: string;
  timestamp: number;
}

interface UseWebSocketSubtitleProps {
  streamUrl: string;
  sourceLang?: string;
  enabled: boolean;
}

export function useWebSocketSubtitle({
  streamUrl,
  sourceLang = 'en',
  enabled,
}: UseWebSocketSubtitleProps) {
  const [subtitles, setSubtitles] = useState<Subtitle[]>([]);
  const [currentSubtitle, setCurrentSubtitle] = useState<Subtitle | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const wsRef = useRef<WebSocket | null>(null);
  const sessionIdRef = useRef<string>(`session_${Date.now()}`);

  useEffect(() => {
    if (!enabled || !streamUrl) {
      return;
    }

    // WebSocket服务器地址
    const wsUrl = 'ws://127.0.0.1:7840';
    
    console.log('[WebSocket] 连接到:', wsUrl);
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('[WebSocket] 连接成功');
        setIsConnected(true);
        setError(null);
        
        // 发送开始录制消息
        const startMessage = {
          action: 'start',
          session_id: sessionIdRef.current,
          stream_url: streamUrl,
          source_lang: sourceLang,
        };
        
        console.log('[WebSocket] 发送开始消息:', startMessage);
        ws.send(JSON.stringify(startMessage));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('[WebSocket] 收到消息:', data);
          
          if (data.type === 'subtitle') {
            const subtitle: Subtitle = {
              original: data.original,
              translated: data.translated,
              timestamp: data.timestamp,
            };
            
            // 更新当前字幕
            setCurrentSubtitle(subtitle);
            
            // 添加到历史记录（最多保留20条）
            setSubtitles((prev) => {
              const newSubtitles = [...prev, subtitle];
              return newSubtitles.slice(-20);
            });
          } else if (data.type === 'started') {
            console.log('[WebSocket] 录制已开始');
          } else if (data.type === 'stopped') {
            console.log('[WebSocket] 录制已停止');
          }
        } catch (err) {
          console.error('[WebSocket] 解析消息失败:', err);
        }
      };

      ws.onerror = (event) => {
        console.error('[WebSocket] 错误:', event);
        setError('WebSocket连接错误');
        setIsConnected(false);
      };

      ws.onclose = () => {
        console.log('[WebSocket] 连接关闭');
        setIsConnected(false);
      };

      // 清理函数
      return () => {
        if (ws.readyState === WebSocket.OPEN) {
          // 发送停止消息
          const stopMessage = {
            action: 'stop',
            session_id: sessionIdRef.current,
          };
          ws.send(JSON.stringify(stopMessage));
        }
        ws.close();
      };
    } catch (err) {
      console.error('[WebSocket] 创建连接失败:', err);
      setError('无法连接到字幕服务');
    }
  }, [enabled, streamUrl, sourceLang]);

  const clearSubtitles = () => {
    setSubtitles([]);
    setCurrentSubtitle(null);
  };

  return {
    subtitles,
    currentSubtitle,
    isConnected,
    error,
    clearSubtitles,
  };
}
