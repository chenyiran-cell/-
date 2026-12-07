// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
// 功能：AI 图文生成模型层——结合数据库中的实时天气调用大模型生成图文，配图从本地图库按天气类型匹配

const chenChatModel = require('./chen_chatModel');
const chenWeatherModel = require('./chen_weatherModel');
const chenArticleModel = require('./chen_articleModel');

// 天气类型 -> 本地配图
const CHEN_IMAGE_MAP = {
  sunny: ['weather_sunny.jpg'],
  cloud: ['weather_sunset.jpg'],
  rain: ['weather_rain.jpg'],
  snow: ['weather_snow1.jpg', 'weather_snow2.jpg']
};

// 截断文本到指定长度
function chenClamp(chenText, chenMax) {
  return String(chenText == null ? '' : chenText).replace(/\s+/g, ' ').trim().slice(0, chenMax);
}

// 从大模型输出中解析 JSON 数组
function chenParseArray(chenReply) {
  const chenText = String(chenReply || '').replace(/```json/gi, '').replace(/```/g, '').trim();
  const chenStart = chenText.indexOf('[');
  const chenEnd = chenText.lastIndexOf(']');
  if (chenStart < 0 || chenEnd <= chenStart) {
    throw new Error('大模型未返回 JSON 数组');
  }
  return JSON.parse(chenText.slice(chenStart, chenEnd + 1));
}

// 根据天气类型挑选本地配图
function chenPickImage(chenType, chenIndex) {
  const chenList = CHEN_IMAGE_MAP[chenType] || CHEN_IMAGE_MAP.cloud;
  return chenList[chenIndex % chenList.length];
}

// 组装实时天气描述文本
async function chenWeatherContext() {
  const chenCurrent = await chenWeatherModel.chenGetCurrent();
  const chenForecast = await chenWeatherModel.chenGetForecast();

  if (!chenCurrent) {
    return {
      chen_text: '大连近期天气以多云为主，气温 15~22℃，适合出行。',
      chen_cond: '多云'
    };
  }

  const chenForecastText = chenForecast.slice(0, 4).map(function (chenItem) {
    return chenItem.chen_day_label + chenItem.chen_cond + ' ' + chenItem.chen_temp_low + '~' + chenItem.chen_temp_high + '℃';
  }).join('；');

  return {
    chen_text: '当前气温 ' + chenCurrent.chen_temp + '℃，天气' + chenCurrent.chen_cond +
      '，湿度 ' + chenCurrent.chen_humidity + '%，' + chenCurrent.chen_wind + '，' + chenCurrent.chen_aqi +
      '。未来几天：' + (chenForecastText || '暂无预报数据') + '。',
    chen_cond: chenCurrent.chen_cond
  };
}

// 调用大模型生成 3 篇图文
async function chenGenerateArticles(chenUsername) {
  const chenWeather = await chenWeatherContext();

  const chenMessages = [
    {
      role: 'system',
      content: '你是大连本地天气内容编辑，擅长写简短、真实、生活化的天气图文。只输出 JSON 数组，不要 Markdown 代码块，不要任何解释。'
    },
    {
      role: 'user',
      content: '实时天气信息：' + chenWeather.chen_text + '\n' +
        '请结合以上真实天气，生成 3 篇大连天气生活图文，输出 JSON 数组，每个元素包含字段：' +
        'chen_title（不超过 20 字）、chen_summary（不超过 60 字）、chen_content（不超过 100 字，要提到具体地点和实用建议）、' +
        'chen_image_type（只能是 sunny、cloud、rain、snow 之一，必须与内容天气一致）、chen_author（中文编辑昵称，不超过 6 字）。' +
        '要求三篇主题不同，覆盖出行、海边活动、穿衣提示等角度，内容必须与当前天气一致，不要编造气温。'
    }
  ];

  let chenItems = null;
  for (let chenTry = 1; chenTry <= 2; chenTry++) {
    const chenResult = await chenChatModel.chenRequest(chenMessages, chenTry === 1 ? 0.9 : 0.6);
    try {
      chenItems = chenParseArray(chenResult.chen_reply);
      break;
    } catch (chenErr) {
      console.warn('【AI 图文】第 ' + chenTry + ' 次解析失败：' + chenErr.message);
    }
  }

  if (!chenItems || chenItems.length === 0) {
    throw new Error('大模型返回内容无法解析为图文数组，请稍后重试');
  }

  const chenNow = new Date();
  const chenAuthorDefault = chenUsername || 'AI 天气编辑';

  const chenReady = chenItems.slice(0, 3).map(function (chenItem, chenIndex) {
    const chenImageType = String(chenItem.chen_image_type || '').toLowerCase();
    return {
      chen_title: chenClamp(chenItem.chen_title, 64),
      chen_summary: chenClamp(chenItem.chen_summary, 255),
      chen_content: chenClamp(chenItem.chen_content, 500),
      chen_image: chenPickImage(chenImageType, chenIndex),
      chen_author: chenClamp(chenItem.chen_author || chenAuthorDefault, 32),
      chen_views: 0,
      chen_likes: 0,
      chen_publish_time: chenNow
    };
  }).filter(function (chenItem) {
    return chenItem.chen_title && chenItem.chen_summary && chenItem.chen_content;
  });

  if (chenReady.length === 0) {
    throw new Error('大模型返回的图文缺少必要字段，请稍后重试');
  }

  const chenRows = await chenArticleModel.chenInsertAiArticles(chenReady);
  console.log('【AI 图文】已生成 ' + chenRows.length + ' 篇，当前天气：' + chenWeather.chen_cond);
  return chenRows;
}

module.exports = { chenGenerateArticles };
