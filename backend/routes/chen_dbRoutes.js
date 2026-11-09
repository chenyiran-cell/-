// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
// 功能：数据库测试接口路由，统一挂在 /api/db 前缀下

const chenExpress = require('express');
const chenRouter = chenExpress.Router();
const chenDbController = require('../controllers/chen_dbController');

chenRouter.post('/test', chenDbController.chenTest);

module.exports = chenRouter;
