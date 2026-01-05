/**
 * 测试DeepSeek API密钥是否有效
 */

import { describe, it, expect } from "vitest";

describe("DeepSeek API", () => {
  it("should validate API key with a simple translation", async () => {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    
    expect(apiKey).toBeDefined();
    expect(apiKey).not.toBe("");

    // 调用DeepSeek API进行简单翻译测试
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: "You are a translator." },
          { role: "user", content: "Translate 'Hello' to Chinese. Only output the translation." },
        ],
        temperature: 0.3,
        max_tokens: 50,
      }),
    });

    expect(response.status).toBe(200);

    const result = await response.json();
    expect(result).toHaveProperty("choices");
    expect(result.choices).toHaveLength(1);
    expect(result.choices[0].message.content).toBeTruthy();

    console.log("✓ DeepSeek API key is valid");
    console.log(`  Translation result: ${result.choices[0].message.content}`);
  }, 30000); // 30秒超时
});
