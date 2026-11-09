// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
// 功能：天气数据模型层（MVC 的 M），只负责与数据库交互

const chenPool = require('../config/chen_db');

// 查询最新一条实时天气
async function chenGetCurrent() {
  const [chenRows] = await chenPool.query(
    'SELECT * FROM chen_weather_current ORDER BY chen_update_time DESC LIMIT 1'
  );
  return chenRows[0] || null;
}

// 查询逐小时预报
async function chenGetHourly() {
  const [chenRows] = await chenPool.query(
    'SELECT * FROM chen_weather_hourly ORDER BY chen_sort ASC'
  );
  return chenRows;
}

// 查询未来几天预报
async function chenGetForecast() {
  const [chenRows] = await chenPool.query(
    'SELECT * FROM chen_weather_forecast ORDER BY chen_sort ASC'
  );
  return chenRows;
}

// 查询天气热榜
async function chenGetHot() {
  const [chenRows] = await chenPool.query(
    'SELECT * FROM chen_weather_hot ORDER BY chen_sort ASC'
  );
  return chenRows;
}

module.exports = {
  chenGetCurrent,
  chenGetHourly,
  chenGetForecast,
  chenGetHot
};
