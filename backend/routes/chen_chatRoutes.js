// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-12 | 大模型：DeepSeek-V4-Flash
// 功能：AI 聊天接口路由，统一挂在 /api/chat 前缀下

const chenExpress = require('express');
const chenRouter = chenExpress.Router();
const chenChatController = require('../controllers/chen_chatController');

chenRouter.post('/send', chenChatController.chenSend);
chenRouter.post('/compress', chenChatController.chenCompress);

module.exports = chenRouter;
