import { describe, it, expect } from 'vitest';

describe('OpenAI API Key Validation', () => {
  it('should validate OpenAI API key by calling models endpoint', async () => {
    const apiKey = process.env.OPENAI_API_KEY;
    
    expect(apiKey).toBeDefined();
    expect(apiKey).toMatch(/^sk-/);
    
    // 调用OpenAI API验证密钥
    const response = await fetch('https://api.openai.com/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });
    
    expect(response.status).toBe(200);
    
    const data = await response.json();
    expect(data.data).toBeDefined();
    expect(Array.isArray(data.data)).toBe(true);
    
    // 验证whisper-1模型存在
    const hasWhisper = data.data.some((model: any) => model.id === 'whisper-1');
    expect(hasWhisper).toBe(true);
    
    console.log('✅ OpenAI API密钥验证成功');
  }, 30000);
});
