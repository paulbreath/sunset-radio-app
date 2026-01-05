/**
 * 字幕相关类型定义
 */

export interface SubtitleItem {
  id: string;
  timestamp: number;
  original: string;
  translation: string;
  language: string;
}

export interface SubtitleState {
  current: SubtitleItem | null;
  history: SubtitleItem[];
  isLoading: boolean;
}
