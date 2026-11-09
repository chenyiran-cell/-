// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
// 功能：Express 服务入口，端口固定 8703，托管 frontend 静态资源，开放跨域

const path = require('path');
const express = require('express');
const cors = require('cors');

const chenWeatherRoutes = require('./routes/chen_weatherRoutes');
const chenDbRoutes = require('./routes/chen_dbRoutes');

const chenApp = express();
const chenPort = Number(process.env.PORT || 8703);

// 支持所有跨域访问
chenApp.use(cors());
chenApp.use(express.json());
chenApp.use(express.urlencoded({ extended: true }));

// 托管前端静态目录
chenApp.use(express.static(path.join(__dirname, '..', 'frontend')));

// 业务接口
chenApp.use('/api/weather', chenWeatherRoutes);
chenApp.use('/api/db', chenDbRoutes);

// 未匹配的接口统一返回 JSON
chenApp.use('/api', function (chenReq, chenRes) {
  chenRes.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

chenApp.listen(chenPort, function () {
  console.log('大连天气网页服务已启动：http://localhost:' + chenPort);
  console.log('前端首页：http://localhost:' + chenPort + '/index.html');
});
