# 🌅 Sunset Radio - 全球电台AI实时翻译

一款支持实时AI翻译的全球电台移动应用，让你无障碍收听世界各地的电台节目。

![Sunset Radio](https://img.shields.io/badge/Platform-iOS%20%7C%20Android-blue)
![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB)
![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020)

## ✨ 核心功能

- 🌍 **30000+ 全球电台**：覆盖全球各国的音乐、新闻、财经、体育等电台
- 🎙️ **实时语音识别**：使用 OpenAI Whisper API 进行高精度语音识别
- 🌐 **实时翻译**：DeepSeek API 实时翻译成中文
- 💬 **实时字幕显示**：WebSocket 推送实时翻译字幕
- 🎨 **日落主题设计**：温暖沉浸的深色主题，橙色渐变效果
- ⭐ **分类收藏夹**：按音乐、新闻、财经等分类管理收藏
- 🔍 **智能搜索**：快速搜索和筛选电台

## 🏗️ 技术架构

### 前端
- **React Native** + **Expo SDK 54**
- **TypeScript**
- **NativeWind** (Tailwind CSS)
- **expo-av** (音频播放)
- **WebSocket** (实时字幕接收)

### 后端
- **Python** + **FastAPI**
- **ffmpeg** (电台流录制)
- **OpenAI Whisper API** (语音识别)
- **DeepSeek API** (翻译)
- **WebSocket** (实时字幕推送)

### 数据源
- **Radio Browser API** (30000+ 全球电台数据)

## 🚀 快速开始

### 前置要求
- Node.js 22+
- Python 3.11+
- ffmpeg
- pnpm

### 安装依赖

```bash
# 安装前端依赖
pnpm install

# 安装后端依赖
cd /path/to/backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 配置环境变量

创建 `.env` 文件：

```env
OPENAI_API_KEY=your_openai_api_key
DEEPSEEK_API_KEY=your_deepseek_api_key
```

### 启动应用

```bash
# 启动前端
pnpm dev

# 启动后端 WebSocket 服务
cd /path/to/backend
source venv/bin/activate
python stream_asr_service.py
```

### 在手机上测试

1. 安装 **Expo Go** APP
2. 扫描终端显示的二维码
3. 开始体验！

## 📱 功能演示

### 首页
- 电台列表展示
- 搜索和国家筛选
- 分类快速导航

### 播放器
- 大型发光播放按钮
- 实时字幕显示（原文+译文）
- 收藏管理

### 分类选择
- 8大分类（音乐、新闻、财经、体育等）
- 大图标 + 发光选中效果

## 🎨 设计理念

**日落主题 (Sunset Theme)**
- 深蓝紫背景 (#1a1a2e)
- 橙色主色调 (#FF6B35)
- 渐变发光效果
- 温暖沉浸的视觉体验

设计参考：Dribbble、Envato 优秀电台 APP 设计

## 🔧 技术亮点

### 1. 移动端音频流录制方案
由于 iOS/Android 不允许 APP 录制系统音频，我们采用**后端录制方案**：
- 后端使用 ffmpeg 拉取电台流
- 每 3 秒录制一段音频
- 上传到 Whisper API 进行 ASR
- 翻译后通过 WebSocket 推送到前端

### 2. 实时字幕推送
- WebSocket 长连接
- 实时推送翻译字幕
- 自动重连机制

### 3. 高性能音频播放
- 使用 expo-av 的 Audio.Sound
- 支持 HLS、MPEG 等多种流媒体格式
- HTTP headers 优化兼容性

## 📄 许可证

MIT License

## 🙏 致谢

- [Radio Browser API](https://www.radio-browser.info/) - 全球电台数据
- [OpenAI Whisper](https://openai.com/research/whisper) - 语音识别
- [DeepSeek](https://www.deepseek.com/) - 翻译服务
- [Expo](https://expo.dev/) - React Native 开发框架

---

**Made with ❤️ by [paulbreath](https://github.com/paulbreath)**
