// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
// 功能：实时天气模型层——调用 Open-Meteo 免费气象接口获取大连真实天气，写入数据库，并调用大模型生成天气小贴士

const chenWeatherModel = require('./chen_weatherModel');
const chenChatModel = require('./chen_chatModel');

// 大连市中心经纬度
const CHEN_LAT = 38.914;
const CHEN_LON = 121.615;
const CHEN_CITY = '大连';
// 数据有效期 10 分钟，超时后自动刷新
const CHEN_TTL_MS = 10 * 60 * 1000;

// WMO 天气代码 -> 中文描述与本地配图
const CHEN_WMO_MAP = {
  0: { chen_cond: '晴', chen_icon: 'weather_sunny.jpg' },
  1: { chen_cond: '晴间多云', chen_icon: 'weather_sunset.jpg' },
  2: { chen_cond: '多云', chen_icon: 'weather_sunset.jpg' },
  3: { chen_cond: '阴', chen_icon: 'weather_sunset.jpg' },
  45: { chen_cond: '雾', chen_icon: 'weather_sunset.jpg' },
  48: { chen_cond: '雾凇', chen_icon: 'weather_snow1.jpg' },
  51: { chen_cond: '毛毛雨', chen_icon: 'weather_rain.jpg' },
  53: { chen_cond: '小雨', chen_icon: 'weather_rain.jpg' },
  55: { chen_cond: '中雨', chen_icon: 'weather_rain.jpg' },
  56: { chen_cond: '冻雨', chen_icon: 'weather_rain.jpg' },
  57: { chen_cond: '冻雨', chen_icon: 'weather_rain.jpg' },
  61: { chen_cond: '小雨', chen_icon: 'weather_rain.jpg' },
  63: { chen_cond: '中雨', chen_icon: 'weather_rain.jpg' },
  65: { chen_cond: '大雨', chen_icon: 'weather_rain.jpg' },
  66: { chen_cond: '冻雨', chen_icon: 'weather_rain.jpg' },
  67: { chen_cond: '冻雨', chen_icon: 'weather_rain.jpg' },
  71: { chen_cond: '小雪', chen_icon: 'weather_snow1.jpg' },
  73: { chen_cond: '中雪', chen_icon: 'weather_snow1.jpg' },
  75: { chen_cond: '大雪', chen_icon: 'weather_snow2.jpg' },
  77: { chen_cond: '米雪', chen_icon: 'weather_snow1.jpg' },
  80: { chen_cond: '阵雨', chen_icon: 'weather_rain.jpg' },
  81: { chen_cond: '强阵雨', chen_icon: 'weather_rain.jpg' },
  82: { chen_cond: '暴雨', chen_icon: 'weather_rain.jpg' },
  85: { chen_cond: '阵雪', chen_icon: 'weather_snow2.jpg' },
  86: { chen_cond: '强阵雪', chen_icon: 'weather_snow2.jpg' },
  95: { chen_cond: '雷阵雨', chen_icon: 'weather_rain.jpg' },
  96: { chen_cond: '雷暴冰雹', chen_icon: 'weather_rain.jpg' },
  99: { chen_cond: '雷暴冰雹', chen_icon: 'weather_rain.jpg' }
};

// 天气代码转中文描述与配图
function chenCodeInfo(chenCode) {
  return CHEN_WMO_MAP[chenCode] || { chen_cond: '多云', chen_icon: 'weather_sunset.jpg' };
}

// 风向角度转中文方位
function chenWindDir(chenDeg) {
  const chenNames = ['北风', '东北风', '东风', '东南风', '南风', '西南风', '西风', '西北风'];
  const chenIndex = Math.round(Number(chenDeg || 0) / 45) % 8;
  return chenNames[chenIndex];
}

// 风速（km/h）转蒲福风级
function chenWindLevel(chenSpeed) {
  const chenSpeedValue = Number(chenSpeed || 0);
  if (chenSpeedValue < 1) return 0;
  if (chenSpeedValue < 6) return 1;
  if (chenSpeedValue < 12) return 2;
  if (chenSpeedValue < 20) return 3;
  if (chenSpeedValue < 29) return 4;
  if (chenSpeedValue < 39) return 5;
  if (chenSpeedValue < 50) return 6;
  if (chenSpeedValue < 62) return 7;
  return 8;
}

// 空气质量指数转中文等级
function chenAqiText(chenAqi) {
  const chenValue = Number(chenAqi);
  if (!Number.isFinite(chenValue)) return '空气良';
  if (chenValue <= 20) return '空气优';
  if (chenValue <= 40) return '空气良';
  if (chenValue <= 60) return '空气轻度污染';
  if (chenValue <= 80) return '空气中度污染';
  return '空气重度污染';
}

// 星期几
function chenWeekName(chenDateText) {
  const chenNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return chenNames[new Date(chenDateText + 'T00:00:00').getDay()];
}

// 带超时的 JSON 请求
async function chenFetchJson(chenUrl, chenTimeoutMs) {
  const chenController = new AbortController();
  const chenTimer = setTimeout(function () {
    chenController.abort();
  }, chenTimeoutMs || 15000);
  try {
    const chenResponse = await fetch(chenUrl, { signal: chenController.signal });
    if (!chenResponse.ok) {
      throw new Error('HTTP ' + chenResponse.status);
    }
    return await chenResponse.json();
  } finally {
    clearTimeout(chenTimer);
  }
}

// 拉取 Open-Meteo 实时天气、逐小时与七天预报
async function chenFetchLive() {
  const chenUrl = 'https://api.open-meteo.com/v1/forecast?latitude=' + CHEN_LAT +
    '&longitude=' + CHEN_LON +
    '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m' +
    '&hourly=temperature_2m,weather_code' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
    '&timezone=Asia%2FShanghai&forecast_days=7';

  console.log('【实时天气】请求 Open-Meteo：' + chenUrl);
  const chenData = await chenFetchJson(chenUrl, 15000);

  if (!chenData || !chenData.current) {
    throw new Error('Open-Meteo 未返回实时天气数据');
  }

  const chenCurrent = chenData.current;
  const chenCurInfo = chenCodeInfo(chenCurrent.weather_code);

  // 逐小时：从当前整点开始取 12 条
  const chenHourlyTime = (chenData.hourly && chenData.hourly.time) || [];
  const chenHourlyTemp = (chenData.hourly && chenData.hourly.temperature_2m) || [];
  const chenHourlyCode = (chenData.hourly && chenData.hourly.weather_code) || [];
  const chenCurrentHour = String(chenCurrent.time || '').slice(0, 13);
  let chenStart = chenHourlyTime.findIndex(function (chenTime) {
    return String(chenTime).slice(0, 13) === chenCurrentHour;
  });
  if (chenStart < 0) {
    chenStart = 0;
  }

  const chenHourly = [];
  for (let chenIndex = chenStart; chenIndex < chenHourlyTime.length && chenHourly.length < 12; chenIndex++) {
    const chenInfo = chenCodeInfo(chenHourlyCode[chenIndex]);
    chenHourly.push({
      chen_city: CHEN_CITY,
      chen_hour_label: chenHourly.length === 0 ? '现在' : String(chenHourlyTime[chenIndex]).slice(11, 13) + '时',
      chen_temp: Math.round(Number(chenHourlyTemp[chenIndex])),
      chen_cond: chenInfo.chen_cond,
      chen_sort: chenHourly.length + 1
    });
  }

  // 未来七天
  const chenDaily = chenData.daily || {};
  const chenDailyTime = chenDaily.time || [];
  const chenDailyCode = chenDaily.weather_code || [];
  const chenDailyMax = chenDaily.temperature_2m_max || [];
  const chenDailyMin = chenDaily.temperature_2m_min || [];

  const chenForecast = chenDailyTime.map(function (chenDate, chenIndex) {
    const chenInfo = chenCodeInfo(chenDailyCode[chenIndex]);
    let chenLabel = chenWeekName(chenDate);
    if (chenIndex === 0) chenLabel = '今天';
    if (chenIndex === 1) chenLabel = '明天';
    if (chenIndex === 2) chenLabel = '后天';
    return {
      chen_city: CHEN_CITY,
      chen_day_label: chenLabel,
      chen_cond: chenInfo.chen_cond,
      chen_temp_low: Math.round(Number(chenDailyMin[chenIndex])),
      chen_temp_high: Math.round(Number(chenDailyMax[chenIndex])),
      chen_icon: chenInfo.chen_icon,
      chen_sort: chenIndex + 1
    };
  });

  return {
    chen_current: {
      chen_city: CHEN_CITY,
      chen_temp: Math.round(Number(chenCurrent.temperature_2m)),
      chen_cond: chenCurInfo.chen_cond,
      chen_aqi: '空气良',
      chen_humidity: Math.round(Number(chenCurrent.relative_humidity_2m)),
      chen_wind: chenWindDir(chenCurrent.wind_direction_10m) + ' ' + chenWindLevel(chenCurrent.wind_speed_10m) + ' 级',
      chen_tip: '',
      chen_update_time: new Date()
    },
    chen_hourly: chenHourly,
    chen_forecast: chenForecast,
    chen_raw_time: chenCurrent.time
  };
}

// 拉取空气质量（失败不影响主流程）
async function chenFetchAqi() {
  const chenUrl = 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + CHEN_LAT +
    '&longitude=' + CHEN_LON + '&current=european_aqi&timezone=Asia%2FShanghai';
  try {
    const chenData = await chenFetchJson(chenUrl, 8000);
    const chenAqi = chenData && chenData.current ? chenData.current.european_aqi : null;
    console.log('【实时天气】空气质量 european_aqi = ' + chenAqi);
    return chenAqiText(chenAqi);
  } catch (chenErr) {
    console.warn('【实时天气】空气质量获取失败，使用默认值：' + chenErr.message);
    return '空气良';
  }
}

// 规则兜底的生活提示（大模型失败时使用）
function chenFallbackTip(chenCurrent, chenForecast) {
  const chenCond = chenCurrent.chen_cond;
  const chenTomorrow = chenForecast[1] || null;
  if (/雪/.test(chenCond)) {
    return '有降雪，路面湿滑，请注意防滑保暖，减少海边停留时间。';
  }
  if (/雨|雷/.test(chenCond)) {
    return '有降水，外出请携带雨具，驾车注意路面湿滑并保持车距。';
  }
  if (/雾/.test(chenCond)) {
    return '有雾，能见度较低，出行请注意交通安全并适当减速。';
  }
  if (chenCurrent.chen_temp >= 28) {
    return '气温较高，紫外线偏强，外出请做好防晒并及时补水。';
  }
  if (chenCurrent.chen_temp <= 5) {
    return '气温较低，海边风大，建议穿厚外套并注意防风保暖。';
  }
  if (chenTomorrow) {
    return '今日体感舒适，适合户外活动；明天' + chenTomorrow.chen_cond + '，气温 ' +
      chenTomorrow.chen_temp_low + '~' + chenTomorrow.chen_temp_high + '℃。';
  }
  return '天气平稳，适合出行，海边活动请注意防风。';
}

// 调用大模型生成一句天气小贴士
async function chenGenerateTip(chenCurrent, chenForecast) {
  const chenForecastText = chenForecast.slice(0, 4).map(function (chenItem) {
    return chenItem.chen_day_label + chenItem.chen_cond + ' ' + chenItem.chen_temp_low + '~' + chenItem.chen_temp_high + '℃';
  }).join('；');

  const chenMessages = [
    {
      role: 'system',
      content: '你是大连天气播报助手。请根据给定的实时天气数据，用一句中文给出生活提示，涵盖穿衣、出行或防晒等最实用的建议。要求：不超过 50 个字，只输出提示正文，不要引号、不要换行、不要任何前缀。'
    },
    {
      role: 'user',
      content: '大连当前气温 ' + chenCurrent.chen_temp + '℃，天气' + chenCurrent.chen_cond +
        '，相对湿度 ' + chenCurrent.chen_humidity + '%，' + chenCurrent.chen_wind +
        '，' + chenCurrent.chen_aqi + '。未来几天：' + chenForecastText + '。'
    }
  ];

  try {
    const chenResult = await chenChatModel.chenRequest(chenMessages, 0.8);
    const chenTip = String(chenResult.chen_reply || '').replace(/[\r\n]+/g, ' ').replace(/^["“”']+|["“”']+$/g, '').trim();
    if (chenTip) {
      return chenTip.slice(0, 120);
    }
  } catch (chenErr) {
    console.warn('【实时天气】大模型生成小贴士失败，使用规则提示：' + chenErr.message);
  }
  return chenFallbackTip(chenCurrent, chenForecast);
}

// 执行一次完整刷新：拉取数据 -> 生成贴士 -> 写库
async function chenDoRefresh() {
  const chenLive = await chenFetchLive();
  chenLive.chen_current.chen_aqi = await chenFetchAqi();
  chenLive.chen_current.chen_tip = await chenGenerateTip(chenLive.chen_current, chenLive.chen_forecast);

  await chenWeatherModel.chenReplaceCurrent(chenLive.chen_current);
  await chenWeatherModel.chenReplaceHourly(chenLive.chen_hourly);
  await chenWeatherModel.chenReplaceForecast(chenLive.chen_forecast);

  console.log('【实时天气】已写入数据库：' + chenLive.chen_current.chen_cond + ' ' +
    chenLive.chen_current.chen_temp + '℃，逐小时 ' + chenLive.chen_hourly.length +
    ' 条，预报 ' + chenLive.chen_forecast.length + ' 天');

  return {
    chen_refreshed: true,
    chen_source: 'Open-Meteo 实时接口 + AI 小贴士',
    chen_update_time: chenLive.chen_current.chen_update_time
  };
}

// 刷新入口：chenForce 为 true 时忽略缓存强制刷新
let chenRefreshing = null;
async function chenRefreshWeather(chenForce) {
  if (!chenForce) {
    const chenLast = await chenWeatherModel.chenGetCurrent();
    const chenAge = chenLast ? Date.now() - new Date(chenLast.chen_update_time).getTime() : Infinity;
    if (chenAge >= 0 && chenAge < CHEN_TTL_MS) {
      return { chen_refreshed: false, chen_source: '数据库缓存（10 分钟内）', chen_update_time: chenLast.chen_update_time };
    }
  }

  if (chenRefreshing) {
    return chenRefreshing;
  }

  chenRefreshing = chenDoRefresh();
  try {
    return await chenRefreshing;
  } finally {
    chenRefreshing = null;
  }
}

module.exports = { chenRefreshWeather, chenCodeInfo };
