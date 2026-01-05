/**
 * 电台分类类型定义
 */

export interface RadioCategory {
  id: string;
  name: string;
  icon: string;
  tags: string[]; // Radio Browser API的tag参数
}

export const RADIO_CATEGORIES: RadioCategory[] = [
  {
    id: "music",
    name: "音乐",
    icon: "🎵",
    tags: ["music", "pop", "rock", "jazz", "classical", "electronic", "dance"],
  },
  {
    id: "news",
    name: "新闻",
    icon: "📰",
    tags: ["news", "talk", "information"],
  },
  {
    id: "business",
    name: "经济财经",
    icon: "💼",
    tags: ["business", "economy", "finance", "stock"],
  },
  {
    id: "sports",
    name: "体育",
    icon: "⚽",
    tags: ["sports", "football", "basketball", "soccer"],
  },
  {
    id: "culture",
    name: "文化艺术",
    icon: "🎭",
    tags: ["culture", "art", "theatre", "literature"],
  },
  {
    id: "education",
    name: "教育科技",
    icon: "📚",
    tags: ["education", "science", "technology", "learning"],
  },
  {
    id: "entertainment",
    name: "娱乐综艺",
    icon: "🎪",
    tags: ["entertainment", "variety", "comedy", "fun"],
  },
  {
    id: "lifestyle",
    name: "生活方式",
    icon: "🏡",
    tags: ["lifestyle", "health", "food", "travel"],
  },
];

export interface Country {
  code: string;
  name: string;
  flag: string;
}

export const POPULAR_COUNTRIES_EXTENDED: Country[] = [
  { code: "US", name: "美国", flag: "🇺🇸" },
  { code: "GB", name: "英国", flag: "🇬🇧" },
  { code: "JP", name: "日本", flag: "🇯🇵" },
  { code: "DE", name: "德国", flag: "🇩🇪" },
  { code: "FR", name: "法国", flag: "🇫🇷" },
  { code: "KR", name: "韩国", flag: "🇰🇷" },
  { code: "CN", name: "中国", flag: "🇨🇳" },
  { code: "ES", name: "西班牙", flag: "🇪🇸" },
  { code: "IT", name: "意大利", flag: "🇮🇹" },
  { code: "CA", name: "加拿大", flag: "🇨🇦" },
  { code: "AU", name: "澳大利亚", flag: "🇦🇺" },
  { code: "BR", name: "巴西", flag: "🇧🇷" },
  { code: "RU", name: "俄罗斯", flag: "🇷🇺" },
  { code: "IN", name: "印度", flag: "🇮🇳" },
  { code: "MX", name: "墨西哥", flag: "🇲🇽" },
  { code: "NL", name: "荷兰", flag: "🇳🇱" },
];
