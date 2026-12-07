// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-12 | 大模型：DeepSeek-V4-Flash
// 功能：AI 聊天模型层，代理请求 SiliconFlow 大模型接口（密钥从 .env 读取）

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

// 清理模型输出中的思维链残留：思维链在前、正式回答在后，存在结束标记时只保留标记之后的内容
function chenCleanContent(chenText) {
  let chenOut = String(chenText == null ? '' : chenText);
  if (/<\/think>/i.test(chenOut)) {
    chenOut = chenOut.replace(/^[\s\S]*?<\/think>/i, '');
  }
  return chenOut.replace(/<\|[^|]*\|>/g, '').replace(/<\/?think>/gi, '').trim();
}

// 统一请求 SiliconFlow 对话接口
async function chenRequest(chenMessages, chenTemperature) {
  const chenApiKey = process.env.SILICONFLOW_API_KEY;
  const chenUrl = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1/chat/completions';
  const chenModel = process.env.CHAT_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';

  if (!chenApiKey) {
    throw new Error('服务端未配置 SILICONFLOW_API_KEY');
  }

  // 请求日志：打印本次发送给大模型的模型名、温度与完整提示词，便于取证与调试
  console.log('【LLM 请求】' + new Date().toLocaleString('zh-CN'));
  console.log('【LLM 请求】model = ' + chenModel + '，temperature = ' + chenTemperature);
  console.log('【LLM 请求】messages = ' + JSON.stringify(chenMessages, null, 2));

  const chenResponse = await fetch(chenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + chenApiKey
    },
    body: JSON.stringify({
      model: chenModel,
      messages: chenMessages,
      temperature: chenTemperature,
      max_tokens: 1024
    })
  });

  const chenResult = await chenResponse.json();

  if (!chenResponse.ok) {
    const chenReason = chenResult.message || chenResult.error || ('HTTP ' + chenResponse.status);
    throw new Error('大模型接口调用失败：' + chenReason);
  }

  const chenChoice = chenResult.choices && chenResult.choices[0];
  const chenContent = chenCleanContent(chenChoice && chenChoice.message ? chenChoice.message.content : '');

  // 响应日志：打印大模型返回的正文与 Token 用量，作为报告中的对话证据
  console.log('【LLM 返回】model = ' + (chenResult.model || chenModel));
  console.log('【LLM 返回】content = ' + chenContent);
  console.log('【LLM 返回】usage = ' + JSON.stringify(chenResult.usage || null));

  return {
    chen_reply: chenContent,
    chen_model: chenResult.model || chenModel,
    chen_usage: chenResult.usage || null
  };
}

// 正常对话
async function chenChat(chenMessages) {
  return chenRequest(chenMessages, 0.7);
}

// 把较早的聊天记录压缩成摘要
async function chenCompress(chenSummary, chenMessages) {
  const chenDialogText = chenMessages.map(function (chenItem) {
    return (chenItem.role === 'user' ? '用户：' : '助手：') + chenItem.content;
  }).join('\n');

  const chenPrompt = [
    {
      role: 'system',
      content: '你是对话摘要助手。请把给定的历史对话压缩成简洁的中文摘要，保留用户身份、关键问题、已确认的事实、用户偏好和待办事项，总长度不超过 300 字，只输出摘要正文。'
    },
    {
      role: 'user',
      content: (chenSummary ? '已有摘要：' + chenSummary + '\n\n' : '') +
        '需要并入摘要的历史对话：\n' + chenDialogText
    }
  ];

  const chenResult = await chenRequest(chenPrompt, 0.2);
  return { chen_summary: chenResult.chen_reply.trim() };
}

module.exports = { chenChat, chenCompress, chenRequest };
