/**
 * 音频录制服务
 * 使用expo-audio录制音频并上传到后端ASR API
 */

import {
  useAudioRecorder,
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  type AudioRecorder as AudioRecorderType,
} from "expo-audio";

/**
 * 请求录音权限
 */
export async function requestRecordingPermissions(): Promise<boolean> {
  try {
    const { granted } = await AudioModule.requestRecordingPermissionsAsync();
    return granted;
  } catch (error) {
    console.error("Error requesting recording permissions:", error);
    return false;
  }
}

/**
 * 配置音频模式以支持录音
 */
export async function setupAudioMode(): Promise<void> {
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: true,
    });
  } catch (error) {
    console.error("Error setting audio mode:", error);
    throw error;
  }
}

/**
 * 上传音频到后端ASR API
 */
export async function uploadAudioForASR(
  audioUri: string,
  language?: string
): Promise<{ text: string; language: string }> {
  try {
    const formData = new FormData();

    // 读取音频文件
    const response = await fetch(audioUri);
    const blob = await response.blob();

    // 根据文件扩展名确定文件类型
    const extension = audioUri.split(".").pop() || "m4a";
    formData.append("audio", blob, `recording.${extension}`);
    
    if (language) {
      formData.append("language", language);
    }

    // 上传到后端ASR API
    const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || "http://localhost:7839";
    const uploadResponse = await fetch(`${backendUrl}/api/asr/transcribe`, {
      method: "POST",
      body: formData,
    });

    if (!uploadResponse.ok) {
      throw new Error(`ASR API error: ${uploadResponse.statusText}`);
    }

    const result = await uploadResponse.json();

    if (!result.success) {
      throw new Error("ASR failed");
    }

    return {
      text: result.text,
      language: result.language,
    };
  } catch (error) {
    console.error("Error uploading audio for ASR:", error);
    throw error;
  }
}

/**
 * 翻译文本
 */
export async function translateText(
  text: string,
  sourceLanguage: string,
  targetLanguage: string = "zh"
): Promise<{ original: string; translation: string }> {
  try {
    const formData = new FormData();
    formData.append("text", text);
    formData.append("source_language", sourceLanguage);
    formData.append("target_language", targetLanguage);

    const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || "http://localhost:7839";
    const response = await fetch(`${backendUrl}/api/asr/translate`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Translation API error: ${response.statusText}`);
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error("Translation failed");
    }

    return {
      original: result.original,
      translation: result.translation,
    };
  } catch (error) {
    console.error("Error translating text:", error);
    throw error;
  }
}
