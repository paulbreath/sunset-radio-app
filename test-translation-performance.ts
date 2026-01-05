/**
 * 翻译API性能测试
 * 测试DeepSeek翻译的实际响应时间
 */

const DEEPSEEK_API_KEY = "sk-17759c635fee472a9f04b0a8a230bb84";
const DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions";

// 测试用例
const testCases = [
  {
    name: "短句（日语）",
    text: "こんにちは、今日はいい天気ですね。",
    targetLang: "zh",
  },
  {
    name: "中句（日语）",
    text: "皆さん、こんにちは。今日は素晴らしい音楽をお届けします。どうぞお楽しみください。",
    targetLang: "zh",
  },
  {
    name: "长句（日语）",
    text: "本日の番組では、クラシック音楽の名曲をお届けします。ベートーヴェンの交響曲第九番「合唱付き」、そしてモーツァルトのピアノ協奏曲第21番をお楽しみいただけます。",
    targetLang: "zh",
  },
  {
    name: "短句（英语）",
    text: "Welcome to our radio station!",
    targetLang: "zh",
  },
  {
    name: "中句（英语）",
    text: "Good morning everyone! Today we have a special program featuring the best hits from the 80s and 90s.",
    targetLang: "zh",
  },
];

async function testTranslation(testCase: typeof testCases[0]) {
  const startTime = Date.now();

  try {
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
            content: `你是专业翻译，将以下内容翻译成中文。只输出翻译结果，不要解释。`,
          },
          {
            role: "user",
            content: testCase.text,
          },
        ],
        temperature: 0.3,
        max_tokens: 500,
      }),
    });

    const endTime = Date.now();
    const duration = endTime - startTime;

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    const data = await response.json();
    const translation = data.choices[0].message.content.trim();

    return {
      success: true,
      duration,
      translation,
    };
  } catch (error) {
    const endTime = Date.now();
    const duration = endTime - startTime;

    return {
      success: false,
      duration,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

async function runPerformanceTest() {
  console.log("=".repeat(80));
  console.log("翻译API性能测试");
  console.log("=".repeat(80));
  console.log();

  const results: Array<{
    name: string;
    duration: number;
    success: boolean;
  }> = [];

  for (const testCase of testCases) {
    console.log(`测试: ${testCase.name}`);
    console.log(`原文: ${testCase.text}`);
    console.log("翻译中...");

    const result = await testTranslation(testCase);

    if (result.success) {
      console.log(`✓ 成功`);
      console.log(`  译文: ${result.translation}`);
      console.log(`  耗时: ${result.duration}ms`);
      results.push({
        name: testCase.name,
        duration: result.duration,
        success: true,
      });
    } else {
      console.log(`✗ 失败`);
      console.log(`  错误: ${result.error}`);
      console.log(`  耗时: ${result.duration}ms`);
      results.push({
        name: testCase.name,
        duration: result.duration,
        success: false,
      });
    }

    console.log();

    // 等待1秒避免频率限制
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  // 统计结果
  console.log("=".repeat(80));
  console.log("测试结果汇总");
  console.log("=".repeat(80));
  console.log();

  const successResults = results.filter((r) => r.success);
  if (successResults.length > 0) {
    const avgDuration =
      successResults.reduce((sum, r) => sum + r.duration, 0) /
      successResults.length;
    const minDuration = Math.min(...successResults.map((r) => r.duration));
    const maxDuration = Math.max(...successResults.map((r) => r.duration));

    console.log(`成功率: ${successResults.length}/${results.length}`);
    console.log(`平均耗时: ${avgDuration.toFixed(0)}ms`);
    console.log(`最短耗时: ${minDuration}ms`);
    console.log(`最长耗时: ${maxDuration}ms`);
    console.log();

    // 评估缓冲时长
    console.log("缓冲时长建议:");
    const recommendedBuffer = Math.ceil((maxDuration + 2000) / 1000); // 加2秒余量
    console.log(`  考虑到翻译耗时（${maxDuration}ms）+ ASR（约1-2秒）+ TTS（约1-2秒）`);
    console.log(`  建议缓冲时长: ${recommendedBuffer}秒以上`);
    console.log(`  推荐: ${Math.max(8, recommendedBuffer)}秒`);
  } else {
    console.log("所有测试均失败");
  }

  console.log();
  console.log("=".repeat(80));
}

// 运行测试
runPerformanceTest().catch(console.error);
