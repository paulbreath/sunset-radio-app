/**
 * 欢迎语音频管理
 * 根据用户语言提供对应的欢迎语音频
 */

import { getLocales } from "expo-localization";
import { Asset } from "expo-asset";

// 欢迎语音频资源映射（8秒版本）
const WELCOME_AUDIO_FILES: Record<string, any> = {
  zh: require("@/assets/audio/welcome-zh-long.wav"),
  en: require("@/assets/audio/welcome-en-long.wav"),
};

// 欢迎语文本映射
export const WELCOME_MESSAGES: Record<string, string> = {
  zh: "欢迎收听 {station}，我们正在为您准备精彩的节目内容，让我们一起倾听来自世界各地的美妙声音",
  en: "Welcome to {station}. We are preparing wonderful content for you. Let's listen to the beautiful voices from around the world together",
  ja: "{station}へようこそ、彼岸からの声を一緒に聴きましょう",
  ko: "{station}에 오신 것을 환영합니다. 저편에서 들려오는 목소리를 함께 들어봅시다",
  es: "Bienvenido a {station}, escuchemos juntos la voz del otro lado",
  fr: "Bienvenue sur {station}, écoutons ensemble la voix de l'autre côté",
  de: "Willkommen bei {station}, hören wir gemeinsam die Stimme von der anderen Seite",
  ru: "Добро пожаловать на {station}, давайте вместе послушаем голос с другой стороны",
};

/**
 * 获取用户语言代码
 */
export function getUserLanguage(): string {
  const locales = getLocales();
  const locale = locales[0];
  return locale?.languageCode || "en";
}

/**
 * 获取欢迎语文本
 */
export function getWelcomeMessage(stationName: string): string {
  const language = getUserLanguage();
  const template = WELCOME_MESSAGES[language] || WELCOME_MESSAGES["en"];
  return template.replace("{station}", stationName);
}

/**
 * 获取欢迎语音频URI
 */
export async function getWelcomeAudioUri(): Promise<string | null> {
  try {
    const language = getUserLanguage();
    
    // 如果有对应语言的音频文件，返回其URI
    const audioFile = WELCOME_AUDIO_FILES[language] || WELCOME_AUDIO_FILES["en"];
    
    if (!audioFile) {
      return null;
    }

    // 加载资源
    const asset = Asset.fromModule(audioFile);
    await asset.downloadAsync();
    
    return asset.localUri || asset.uri;
  } catch (error) {
    console.error("Error loading welcome audio:", error);
    return null;
  }
}

/**
 * 检查是否有对应语言的音频文件
 */
export function hasWelcomeAudio(language?: string): boolean {
  const lang = language || getUserLanguage();
  return lang in WELCOME_AUDIO_FILES;
}
