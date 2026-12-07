// 姓名：陈依然 | 学号：24001010703 | 时间：2026-12-07 | 大模型：DeepSeek-V4-Flash
// 功能：AI 新闻接口路由，统一挂在 /api/news 前缀下

const chenExpress = require('express');
const chenRouter = chenExpress.Router();
const chenNewsController = require('../controllers/chen_newsController');

chenRouter.get('/list', chenNewsController.chenList);

module.exports = chenRouter;
