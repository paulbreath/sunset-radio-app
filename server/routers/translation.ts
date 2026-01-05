/**
 * 翻译API路由
 * 使用DeepSeek进行翻译
 */

import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";

// DeepSeek API配置
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || "sk-17759c635fee472a9f04b0a8a230bb84";
const DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions";

export const translationRouter = router({
  /**
   * 翻译文本
   */
  translate: publicProcedure
    .input(
      z.object({
        text: z.string(),
        sourceLang: z.string().optional(),
        targetLang: z.string().default("zh"),
      })
    )
    .mutation(async ({ input }) => {
      const { text, sourceLang, targetLang } = input;

      try {
        // 调用DeepSeek API
        const response = await fetch(DEEPSEEK_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${DEEPSEEK_API_KEY}`,
          },
          body: JSON.stringify({
            model: "deepseek-chat",
            messages: [
              {
                role: "system",
                content: `你是专业翻译，将以下内容翻译成${getLanguageName(targetLang)}。只输出翻译结果，不要解释。`,
              },
              {
                role: "user",
                content: text,
              },
            ],
            temperature: 0.3,
            max_tokens: 500,
          }),
        });

        if (!response.ok) {
          throw new Error(`DeepSeek API error: ${response.statusText}`);
        }

        const data = await response.json();
        const translation = data.choices[0].message.content.trim();

        return {
          success: true,
          original: text,
          translation,
          sourceLang: sourceLang || "auto",
          targetLang,
        };
      } catch (error) {
        console.error("Translation error:", error);
        return {
          success: false,
          original: text,
          translation: text, // 失败时返回原文
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    }),

  /**
   * 批量翻译（用于实时翻译场景）
   */
  batchTranslate: publicProcedure
    .input(
      z.object({
        texts: z.array(z.string()),
        sourceLang: z.string().optional(),
        targetLang: z.string().default("zh"),
      })
    )
    .mutation(async ({ input }) => {
      const { texts, sourceLang, targetLang } = input;

      try {
        // 并发翻译所有文本
        const results = await Promise.all(
          texts.map(async (text) => {
            const response = await fetch(DEEPSEEK_API_URL, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${DEEPSEEK_API_KEY}`,
              },
              body: JSON.stringify({
                model: "deepseek-chat",
                messages: [
                  {
                    role: "system",
                    content: `你是专业翻译，将以下内容翻译成${getLanguageName(targetLang)}。只输出翻译结果，不要解释。`,
                  },
                  {
                    role: "user",
                    content: text,
                  },
                ],
                temperature: 0.3,
                max_tokens: 500,
              }),
            });

            if (!response.ok) {
              return { original: text, translation: text };
            }

            const data = await response.json();
            const translation = data.choices[0].message.content.trim();

            return { original: text, translation };
          })
        );

        return {
          success: true,
          results,
        };
      } catch (error) {
        console.error("Batch translation error:", error);
        return {
          success: false,
          results: texts.map((text) => ({ original: text, translation: text })),
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    }),
});

/**
 * 获取语言名称
 */
function getLanguageName(code: string): string {
  const langMap: Record<string, string> = {
    zh: "中文",
    en: "English",
    ja: "日本語",
    ko: "한국어",
    es: "Español",
    fr: "Français",
    de: "Deutsch",
  };
  return langMap[code] || code;
}
