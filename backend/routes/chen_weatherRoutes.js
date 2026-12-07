// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-09 | 大模型：DeepSeek-V4-Flash
// 功能：天气接口路由，统一挂在 /api/weather 前缀下

const chenExpress = require('express');
const chenRouter = chenExpress.Router();
const chenWeatherController = require('../controllers/chen_weatherController');

chenRouter.get('/current', chenWeatherController.chenCurrent);
chenRouter.get('/hourly', chenWeatherController.chenHourly);
chenRouter.get('/forecast', chenWeatherController.chenForecast);
chenRouter.get('/hot', chenWeatherController.chenHot);
chenRouter.get('/all', chenWeatherController.chenAll);
chenRouter.get('/refresh', chenWeatherController.chenRefresh);
chenRouter.post('/refresh', chenWeatherController.chenRefresh);

module.exports = chenRouter;
