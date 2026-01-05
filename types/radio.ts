/**
 * 电台数据类型定义
 */

export interface RadioStation {
  /** 电台唯一ID */
  stationuuid: string;
  /** 电台名称 */
  name: string;
  /** 电台流URL */
  url: string;
  /** 电台流URL（已解析） */
  url_resolved: string;
  /** 国家 */
  country: string;
  /** 国家代码 */
  countrycode: string;
  /** 语言 */
  language: string;
  /** 标签 */
  tags: string;
  /** 投票数 */
  votes: number;
  /** 图标URL */
  favicon: string;
  /** 比特率 */
  bitrate: number;
  /** 编解码器 */
  codec: string;
}

export interface SearchFilters {
  /** 国家代码 */
  country?: string;
  /** 语言 */
  language?: string;
  /** 电台名称 */
  name?: string;
  /** 标签 */
  tag?: string;
}

export interface FavoriteStation {
  /** 电台ID */
  stationuuid: string;
  /** 添加时间 */
  addedAt: number;
}

export interface PlaybackState {
  /** 当前播放的电台 */
  currentStation: RadioStation | null;
  /** 是否正在播放 */
  isPlaying: boolean;
  /** 音量 (0-1) */
  volume: number;
  /** 是否启用翻译 */
  translationEnabled: boolean;
}

export interface TranscriptSegment {
  /** 原文 */
  original: string;
  /** 译文 */
  translation: string;
  /** 时间戳 */
  timestamp: number;
  /** 语言 */
  language: string;
}
