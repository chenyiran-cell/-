// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-09 | 大模型：DeepSeek-V4-Flash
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

// 用实时接口数据整体替换当前天气
async function chenReplaceCurrent(chenRow) {
  await chenPool.query('DELETE FROM chen_weather_current');
  await chenPool.query(
    'INSERT INTO chen_weather_current (chen_city, chen_temp, chen_cond, chen_aqi, chen_humidity, chen_wind, chen_tip, chen_update_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [chenRow.chen_city, chenRow.chen_temp, chenRow.chen_cond, chenRow.chen_aqi, chenRow.chen_humidity, chenRow.chen_wind, chenRow.chen_tip, chenRow.chen_update_time]
  );
}

// 用实时接口数据整体替换逐小时预报
async function chenReplaceHourly(chenList) {
  await chenPool.query('DELETE FROM chen_weather_hourly');
  for (const chenItem of chenList) {
    await chenPool.query(
      'INSERT INTO chen_weather_hourly (chen_city, chen_hour_label, chen_temp, chen_cond, chen_sort) VALUES (?, ?, ?, ?, ?)',
      [chenItem.chen_city, chenItem.chen_hour_label, chenItem.chen_temp, chenItem.chen_cond, chenItem.chen_sort]
    );
  }
}

// 用实时接口数据整体替换未来几天预报
async function chenReplaceForecast(chenList) {
  await chenPool.query('DELETE FROM chen_weather_forecast');
  for (const chenItem of chenList) {
    await chenPool.query(
      'INSERT INTO chen_weather_forecast (chen_city, chen_day_label, chen_cond, chen_temp_low, chen_temp_high, chen_icon, chen_sort) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [chenItem.chen_city, chenItem.chen_day_label, chenItem.chen_cond, chenItem.chen_temp_low, chenItem.chen_temp_high, chenItem.chen_icon, chenItem.chen_sort]
    );
  }
}

module.exports = {
  chenGetCurrent,
  chenGetHourly,
  chenGetForecast,
  chenGetHot,
  chenReplaceCurrent,
  chenReplaceHourly,
  chenReplaceForecast
};
