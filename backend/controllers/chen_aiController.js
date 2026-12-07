// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-16 | 大模型：Qwen3-VL-32B（图像）、SenseVoiceSmall（语音）
// 功能：AI 图像识别与语音识别控制器

const fs = require('fs');
const chenAiModel = require('../models/chen_aiModel');

// 图像识别
async function chenVision(chenReq, chenRes) {
  if (!chenReq.file) {
    return chenRes.json({ code: 400, msg: '请选择要识别的图片', data: null });
  }

  const chenFilePath = chenReq.file.path;
  const chenQuestion = (chenReq.body && chenReq.body.chen_question) || '';

  try {
    const chenData = await chenAiModel.chenRecognizeImage(chenFilePath, chenQuestion);
    chenRes.json({
      code: 0,
      msg: '图像识别完成',
      data: {
        chen_file_name: chenReq.file.originalname,
        chen_question: chenData.chen_question,
        chen_answer: chenData.chen_answer,
        chen_model: chenData.chen_model,
        chen_usage: chenData.chen_usage
      }
    });
  } catch (chenErr) {
    console.error('【图像识别】识别失败：', chenErr);
    chenRes.json({ code: 500, msg: chenErr.message, data: null });
  } finally {
    fs.unlink(chenFilePath, function () {});
  }
}

// 语音识别
async function chenAsr(chenReq, chenRes) {
  if (!chenReq.file) {
    return chenRes.json({ code: 400, msg: '请选择要识别的音频文件', data: null });
  }

  const chenFilePath = chenReq.file.path;

  try {
    const chenData = await chenAiModel.chenTranscribeAudio(chenFilePath, chenReq.file.originalname);
    chenRes.json({
      code: 0,
      msg: '语音识别完成',
      data: {
        chen_file_name: chenReq.file.originalname,
        chen_text: chenData.chen_text,
        chen_language: chenData.chen_language,
        chen_duration: chenData.chen_duration,
        chen_model: chenData.chen_model
      }
    });
  } catch (chenErr) {
    console.error('【语音识别】识别失败：', chenErr);
    chenRes.json({ code: 500, msg: chenErr.message, data: null });
  } finally {
    fs.unlink(chenFilePath, function () {});
  }
}

module.exports = { chenVision, chenAsr };
