/**
 * 分类收藏夹类型定义
 */

export interface FavoriteCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export const DEFAULT_FAVORITE_CATEGORIES: FavoriteCategory[] = [
  {
    id: "all",
    name: "全部收藏",
    icon: "⭐",
    color: "#FFD700",
  },
  {
    id: "music",
    name: "我的音乐",
    icon: "🎵",
    color: "#FF6B6B",
  },
  {
    id: "news",
    name: "我的新闻",
    icon: "📰",
    color: "#4ECDC4",
  },
  {
    id: "business",
    name: "我的财经",
    icon: "💼",
    color: "#95E1D3",
  },
  {
    id: "sports",
    name: "我的体育",
    icon: "⚽",
    color: "#F38181",
  },
  {
    id: "culture",
    name: "我的文化",
    icon: "🎭",
    color: "#AA96DA",
  },
  {
    id: "education",
    name: "我的教育",
    icon: "📚",
    color: "#FCBAD3",
  },
  {
    id: "entertainment",
    name: "我的娱乐",
    icon: "🎪",
    color: "#FFFFD2",
  },
  {
    id: "lifestyle",
    name: "我的生活",
    icon: "🏡",
    color: "#A8D8EA",
  },
];

export interface FavoriteStation {
  stationId: string;
  categoryId: string;
  addedAt: number;
}
