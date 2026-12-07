// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-16 | 大模型：Qwen3-VL-32B（图像）、SenseVoiceSmall（语音）
// 功能：AI 图像识别与语音识别路由，统一挂在 /api/ai 前缀下

const fs = require('fs');
const path = require('path');
const chenExpress = require('express');
const chenMulter = require('multer');
const chenAiController = require('../controllers/chen_aiController');

const chenRouter = chenExpress.Router();

const chenUploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(chenUploadDir)) {
  fs.mkdirSync(chenUploadDir, { recursive: true });
}

const chenStorage = chenMulter.diskStorage({
  destination: function (chenReq, chenFile, chenCb) {
    chenCb(null, chenUploadDir);
  },
  filename: function (chenReq, chenFile, chenCb) {
    const chenExt = path.extname(chenFile.originalname).toLowerCase();
    const chenRandom = Math.random().toString(36).slice(2, 8);
    chenCb(null, 'chen_ai_' + Date.now() + '_' + chenRandom + chenExt);
  }
});

// 图片上传：最多 10MB
const chenImageUploader = chenMulter({
  storage: chenStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: function (chenReq, chenFile, chenCb) {
    const chenExt = path.extname(chenFile.originalname).toLowerCase();
    if (['.jpg', '.jpeg', '.png', '.webp', '.bmp'].indexOf(chenExt) === -1) {
      return chenCb(new Error('仅支持 JPG、PNG、WEBP、BMP 格式图片'));
    }
    chenCb(null, true);
  }
});

// 音频上传：最多 20MB
const chenAudioUploader = chenMulter({
  storage: chenStorage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: function (chenReq, chenFile, chenCb) {
    const chenExt = path.extname(chenFile.originalname).toLowerCase();
    if (['.mp3', '.wav', '.m4a', '.webm', '.ogg', '.flac', '.mp4'].indexOf(chenExt) === -1) {
      return chenCb(new Error('仅支持 MP3、WAV、M4A、WEBM、OGG、FLAC 格式音频'));
    }
    chenCb(null, true);
  }
});

function chenWrapUploader(chenUploader) {
  return function (chenReq, chenRes, chenNext) {
    chenUploader.single('chen_file')(chenReq, chenRes, function (chenErr) {
      if (chenErr) {
        return chenRes.json({ code: 400, msg: chenErr.message, data: null });
      }
      chenNext();
    });
  };
}

chenRouter.post('/vision', chenWrapUploader(chenImageUploader), chenAiController.chenVision);
chenRouter.post('/asr', chenWrapUploader(chenAudioUploader), chenAiController.chenAsr);

module.exports = chenRouter;
