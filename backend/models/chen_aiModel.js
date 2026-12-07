// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-16 | 大模型：Qwen3-VL-32B（图像）、SenseVoiceSmall（语音）
// 功能：AI 图像识别与语音识别模型层（调用 SiliconFlow 视觉大模型与语音转写接口）

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

// 图片扩展名对应 MIME
function chenImageMime(chenExt) {
  const chenMap = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.bmp': 'image/bmp'
  };
  return chenMap[chenExt.toLowerCase()] || 'image/jpeg';
}

// 调用外部大模型：统一超时（90 秒）并在网络中断时自动重试一次
// chenBuildOptions 每次重试都重新构造请求参数，避免 FormData 的流被重复读取
async function chenFetchWithRetry(chenUrl, chenBuildOptions, chenLabel) {
  const chenTimeoutMs = 90 * 1000;
  const chenAttempts = 2;
  let chenLastError = null;

  for (let chenTry = 1; chenTry <= chenAttempts; chenTry++) {
    const chenController = new AbortController();
    const chenTimer = setTimeout(function () {
      chenController.abort();
    }, chenTimeoutMs);

    try {
      const chenOptions = Object.assign({}, chenBuildOptions(), { signal: chenController.signal });
      const chenResponse = await fetch(chenUrl, chenOptions);
      const chenResult = await chenResponse.json();
      clearTimeout(chenTimer);
      return { chenResponse: chenResponse, chenResult: chenResult };
    } catch (chenErr) {
      clearTimeout(chenTimer);
      chenLastError = chenErr;

      const chenMessage = String((chenErr && chenErr.message) || '') + ' ' +
        String((chenErr && chenErr.cause && chenErr.cause.code) || '');
      const chenRetryable = /fetch failed|ECONNRESET|ETIMEDOUT|socket hang up|aborted|AbortError/i.test(chenMessage);

      console.error('【' + chenLabel + '】第 ' + chenTry + ' 次请求失败：' + chenMessage.trim());

      if (chenTry < chenAttempts && chenRetryable) {
        console.warn('【' + chenLabel + '】网络中断，1 秒后自动重试');
        await new Promise(function (chenResolve) {
          setTimeout(chenResolve, 1000);
        });
        continue;
      }
      break;
    }
  }

  throw chenLastError;
}

// 图像识别：把图片转为 base64 后交给视觉大模型理解
async function chenRecognizeImage(chenFilePath, chenQuestion) {
  const chenApiKey = process.env.SILICONFLOW_API_KEY;
  const chenModel = process.env.VISION_MODEL || 'Qwen/Qwen3-VL-32B-Instruct';
  const chenUrl = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1/chat/completions';

  if (!chenApiKey) {
    throw new Error('服务端未配置 SILICONFLOW_API_KEY');
  }

  const chenMime = chenImageMime(path.extname(chenFilePath));
  const chenBase64 = fs.readFileSync(chenFilePath).toString('base64');
  const chenText = chenQuestion && chenQuestion.trim()
    ? chenQuestion.trim()
    : '请描述这张图片的主要内容，并指出图中的关键信息和文字（如果有）。';

  const chenMessages = [{
    role: 'user',
    content: [
      { type: 'image_url', image_url: { url: 'data:' + chenMime + ';base64,' + chenBase64 } },
      { type: 'text', text: chenText }
    ]
  }];

  const chenResponse = await chenFetchWithRetry(chenUrl, function () {
    return {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + chenApiKey
      },
      body: JSON.stringify({ model: chenModel, messages: chenMessages, max_tokens: 1024 })
    };
  }, '图像识别');

  const chenResult = chenResponse.chenResult;

  if (!chenResponse.chenResponse.ok) {
    const chenReason = chenResult.message || chenResult.error || ('HTTP ' + chenResponse.chenResponse.status);
    throw new Error('图像识别接口调用失败：' + chenReason);
  }

  console.log('【图像识别】模型：' + (chenResult.model || chenModel) +
    ' | tokens：' + (chenResult.usage ? chenResult.usage.total_tokens : '未知') +
    ' | 提问：' + chenText);

  return {
    chen_model: chenResult.model || chenModel,
    chen_question: chenText,
    chen_answer: chenResult.choices[0].message.content,
    chen_usage: chenResult.usage || null
  };
}

// 语音识别：上传音频到 SiliconFlow 语音转写接口
async function chenTranscribeAudio(chenFilePath, chenFileName) {
  const chenApiKey = process.env.SILICONFLOW_API_KEY;
  const chenModel = process.env.ASR_MODEL || 'FunAudioLLM/SenseVoiceSmall';
  const chenUrl = process.env.ASR_URL || 'https://api.siliconflow.cn/v1/audio/transcriptions';

  if (!chenApiKey) {
    throw new Error('服务端未配置 SILICONFLOW_API_KEY');
  }

  const chenBuffer = fs.readFileSync(chenFilePath);

  const chenResponse = await chenFetchWithRetry(chenUrl, function () {
    // 每次重试都重新构造 FormData，避免请求体流被重复读取
    const chenForm = new FormData();
    chenForm.append('file', new Blob([chenBuffer]), chenFileName);
    chenForm.append('model', chenModel);
    return {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + chenApiKey },
      body: chenForm
    };
  }, '语音识别');

  const chenResult = chenResponse.chenResult;

  if (!chenResponse.chenResponse.ok) {
    const chenReason = chenResult.message || chenResult.error || ('HTTP ' + chenResponse.chenResponse.status);
    throw new Error('语音识别接口调用失败：' + chenReason);
  }

  console.log('【语音识别】文件：' + chenFileName +
    ' | 语言：' + (chenResult.language || '未知') +
    ' | 文本长度：' + String(chenResult.text || '').length);

  return {
    chen_model: chenModel,
    chen_text: chenResult.text || '',
    chen_language: chenResult.language || '',
    chen_duration: chenResult.usage ? chenResult.usage.seconds : null
  };
}

module.exports = { chenRecognizeImage, chenTranscribeAudio };
