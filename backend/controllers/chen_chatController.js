// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-12 | 大模型：DeepSeek-V4-Flash
// 功能：AI 聊天接口控制器（支持携带历史对话摘要）

const chenChatModel = require('../models/chen_chatModel');

const CHEN_SYSTEM_PROMPT = '你是一个有用的助手，请使用简体中文简洁地回答用户问题。';

// 校验并整理前端传入的消息数组
function chenCheckMessages(chenMessages) {
  if (!Array.isArray(chenMessages) || chenMessages.length === 0) {
    return null;
  }
  const chenAllowedRoles = ['system', 'user', 'assistant'];
  const chenResult = [];

  for (const chenItem of chenMessages) {
    if (!chenItem || chenAllowedRoles.indexOf(chenItem.role) === -1) {
      return null;
    }
    chenResult.push({
      role: chenItem.role,
      content: String(chenItem.content || '')
    });
  }
  return chenResult;
}

// AI 对话接口：系统提示词 + 历史摘要 + 最近对话
async function chenSend(chenReq, chenRes) {
  const chenMessages = chenCheckMessages(chenReq.body && chenReq.body.chen_messages);
  if (!chenMessages) {
    return chenRes.json({ code: 400, msg: '消息格式不正确', data: null });
  }

  const chenSummary = String((chenReq.body && chenReq.body.chen_summary) || '').trim();
  const chenContext = [{ role: 'system', content: CHEN_SYSTEM_PROMPT }];

  if (chenSummary) {
    chenContext.push({
      role: 'system',
      content: '以下是本次会话中较早聊天记录的摘要，请结合摘要回答后续问题：\n' + chenSummary
    });
  }

  try {
    const chenData = await chenChatModel.chenChat(chenContext.concat(chenMessages));
    if (!chenData.chen_reply) {
      return chenRes.json({ code: 500, msg: '大模型未返回有效内容', data: chenData });
    }
    chenRes.json({ code: 0, msg: '对话成功', data: chenData });
  } catch (chenErr) {
    chenRes.json({ code: 500, msg: chenErr.message, data: null });
  }
}

// 压缩历史聊天记录接口
async function chenCompress(chenReq, chenRes) {
  const chenMessages = chenCheckMessages(chenReq.body && chenReq.body.chen_messages);
  if (!chenMessages) {
    return chenRes.json({ code: 400, msg: '待压缩的历史记录格式不正确', data: null });
  }

  const chenSummary = String((chenReq.body && chenReq.body.chen_summary) || '').trim();

  try {
    const chenData = await chenChatModel.chenCompress(chenSummary, chenMessages);
    if (!chenData.chen_summary) {
      return chenRes.json({ code: 500, msg: '摘要生成失败', data: null });
    }
    chenRes.json({
      code: 0,
      msg: '历史记录压缩成功',
      data: { chen_summary: chenData.chen_summary, chen_compressed_count: chenMessages.length }
    });
  } catch (chenErr) {
    chenRes.json({ code: 500, msg: chenErr.message, data: null });
  }
}

module.exports = { chenSend, chenCompress };
