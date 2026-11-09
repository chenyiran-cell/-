// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
// 功能：天气接口控制器（MVC 的 C），统一返回 { code, msg, data }

const chenWeatherModel = require('../models/chen_weatherModel');

// 统一成功响应
function chenSuccess(chenRes, chenData, chenMsg) {
  chenRes.json({ code: 0, msg: chenMsg || '请求成功', data: chenData });
}

// 统一失败响应
function chenFail(chenRes, chenMsg) {
  chenRes.status(500).json({ code: 500, msg: chenMsg || '服务器内部错误', data: null });
}

// 实时天气
async function chenCurrent(chenReq, chenRes) {
  try {
    const chenData = await chenWeatherModel.chenGetCurrent();
    if (!chenData) {
      return chenRes.json({ code: 404, msg: '暂无实时天气数据', data: null });
    }
    chenSuccess(chenRes, chenData);
  } catch (chenErr) {
    chenFail(chenRes, '查询实时天气失败：' + chenErr.message);
  }
}

// 逐小时预报
async function chenHourly(chenReq, chenRes) {
  try {
    const chenData = await chenWeatherModel.chenGetHourly();
    chenSuccess(chenRes, chenData);
  } catch (chenErr) {
    chenFail(chenRes, '查询逐小时预报失败：' + chenErr.message);
  }
}

// 未来几天预报
async function chenForecast(chenReq, chenRes) {
  try {
    const chenData = await chenWeatherModel.chenGetForecast();
    chenSuccess(chenRes, chenData);
  } catch (chenErr) {
    chenFail(chenRes, '查询未来几天预报失败：' + chenErr.message);
  }
}

// 天气热榜
async function chenHot(chenReq, chenRes) {
  try {
    const chenData = await chenWeatherModel.chenGetHot();
    chenSuccess(chenRes, chenData);
  } catch (chenErr) {
    chenFail(chenRes, '查询天气热榜失败：' + chenErr.message);
  }
}

// 一次性返回页面所需的全部天气数据
async function chenAll(chenReq, chenRes) {
  try {
    const chenCurrentData = await chenWeatherModel.chenGetCurrent();
    const chenHourlyData = await chenWeatherModel.chenGetHourly();
    const chenForecastData = await chenWeatherModel.chenGetForecast();
    const chenHotData = await chenWeatherModel.chenGetHot();
    chenSuccess(chenRes, {
      chenCurrent: chenCurrentData,
      chenHourly: chenHourlyData,
      chenForecast: chenForecastData,
      chenHot: chenHotData
    });
  } catch (chenErr) {
    chenFail(chenRes, '查询天气数据失败：' + chenErr.message);
  }
}

module.exports = {
  chenCurrent,
  chenHourly,
  chenForecast,
  chenHot,
  chenAll
};
