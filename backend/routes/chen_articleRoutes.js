// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
// 功能：图文列表接口路由，统一挂在 /api/article 前缀下

const chenExpress = require('express');
const chenRouter = chenExpress.Router();
const chenArticleController = require('../controllers/chen_articleController');

chenRouter.get('/list', chenArticleController.chenList);
chenRouter.get('/liked', chenArticleController.chenLikedList);
chenRouter.get('/detail/:chenId', chenArticleController.chenDetail);
chenRouter.post('/like', chenArticleController.chenLike);
chenRouter.post('/generate', chenArticleController.chenGenerate);

module.exports = chenRouter;
