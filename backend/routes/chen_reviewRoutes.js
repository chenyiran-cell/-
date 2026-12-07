// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-16 | 大模型：DeepSeek-V4-Flash
// 功能：商业评论情感分类路由，统一挂在 /api/review 前缀下

const fs = require('fs');
const path = require('path');
const chenExpress = require('express');
const chenMulter = require('multer');
const chenReviewController = require('../controllers/chen_reviewController');

const chenRouter = chenExpress.Router();

// 上传目录：backend/uploads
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
    chenCb(null, 'chen_review_' + Date.now() + '_' + chenRandom + chenExt);
  }
});

const chenUploader = chenMulter({
  storage: chenStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: function (chenReq, chenFile, chenCb) {
    const chenExt = path.extname(chenFile.originalname).toLowerCase();
    if (['.xlsx', '.xls'].indexOf(chenExt) === -1) {
      return chenCb(new Error('仅支持上传 .xlsx / .xls 格式的 Excel 文件'));
    }
    chenCb(null, true);
  }
});

// 上传失败时统一返回 JSON
function chenUploadMiddleware(chenReq, chenRes, chenNext) {
  chenUploader.single('chen_file')(chenReq, chenRes, function (chenErr) {
    if (chenErr) {
      return chenRes.json({ code: 400, msg: chenErr.message, data: null });
    }
    chenNext();
  });
}

chenRouter.post('/analyze', chenUploadMiddleware, chenReviewController.chenAnalyze);

module.exports = chenRouter;
