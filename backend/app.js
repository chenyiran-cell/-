// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-09 | 大模型：DeepSeek-V4-Flash
// 功能：Express 服务入口，端口固定 8703，托管 frontend 静态资源，开放跨域

const path = require('path');
const express = require('express');
const cors = require('cors');

const chenWeatherRoutes = require('./routes/chen_weatherRoutes');
const chenDbRoutes = require('./routes/chen_dbRoutes');
const chenArticleRoutes = require('./routes/chen_articleRoutes');
const chenChatRoutes = require('./routes/chen_chatRoutes');
const chenKbRoutes = require('./routes/chen_kbRoutes');
const chenReviewRoutes = require('./routes/chen_reviewRoutes');
const chenAiRoutes = require('./routes/chen_aiRoutes');
const chenUserRoutes = require('./routes/chen_userRoutes');
const chenNewsRoutes = require('./routes/chen_newsRoutes');

const chenApp = express();
const chenPort = Number(process.env.PORT || 8703);

// 支持所有跨域访问
chenApp.use(cors());
chenApp.use(express.json());
chenApp.use(express.urlencoded({ extended: true }));

// 托管前端静态目录
chenApp.use(express.static(path.join(__dirname, '..', 'frontend')));

// 浏览器默认请求的站点图标：项目未放 ico，直接回 204 避免控制台 404
chenApp.get('/favicon.ico', function (chenReq, chenRes) {
  chenRes.status(204).end();
});

// 业务接口
chenApp.use('/api/weather', chenWeatherRoutes);
chenApp.use('/api/db', chenDbRoutes);
chenApp.use('/api/article', chenArticleRoutes);
chenApp.use('/api/chat', chenChatRoutes);
chenApp.use('/api/kb', chenKbRoutes);
chenApp.use('/api/review', chenReviewRoutes);
chenApp.use('/api/ai', chenAiRoutes);
chenApp.use('/api/news', chenNewsRoutes);
chenApp.use('/api', chenUserRoutes);

// 未匹配的接口统一返回 JSON
chenApp.use('/api', function (chenReq, chenRes) {
  chenRes.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

chenApp.listen(chenPort, function () {
  console.log('大连天气网页服务已启动：http://localhost:' + chenPort);
  console.log('前端首页：http://localhost:' + chenPort + '/index.html');
});
