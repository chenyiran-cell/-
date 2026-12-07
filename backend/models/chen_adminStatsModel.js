// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
// 功能：管理员仪表盘统计模型（账号、图文、点赞、知识库与实时天气概览）

const chenPool = require('../config/chen_db');

// 数字字段统一转成数字
function chenNum(chenValue) {
  return Number(chenValue || 0);
}

// 汇总后台仪表盘所需的统计数据
async function chenGetStats() {
  const [chenUserRows] = await chenPool.query(
    "SELECT COUNT(*) AS chen_total, " +
    "SUM(chen_role = 'admin') AS chen_admin, " +
    "SUM(chen_status = 'active') AS chen_active, " +
    "SUM(chen_status = 'disabled') AS chen_disabled FROM chen_user"
  );

  const [chenArticleRows] = await chenPool.query(
    'SELECT COUNT(*) AS chen_total, SUM(chen_ai = 1) AS chen_ai FROM chen_article'
  );

  const [chenLikeRows] = await chenPool.query('SELECT COUNT(*) AS chen_total FROM chen_article_like');
  const [chenFileRows] = await chenPool.query('SELECT COUNT(*) AS chen_total FROM chen_kb_file');
  const [chenChunkRows] = await chenPool.query('SELECT COUNT(*) AS chen_total FROM chen_kb_chunk');

  const [chenWeatherRows] = await chenPool.query(
    'SELECT chen_update_time FROM chen_weather_current ORDER BY chen_update_time DESC LIMIT 1'
  );

  const [chenForecastRows] = await chenPool.query('SELECT COUNT(*) AS chen_total FROM chen_weather_forecast');

  // 近 7 天新增图文（先按日期分组统计，再补齐没有数据的日期）
  const [chenDailyRows] = await chenPool.query(
    'SELECT DATE_FORMAT(chen_publish_time, "%Y-%m-%d") AS chen_date, COUNT(*) AS chen_count ' +
    'FROM chen_article WHERE chen_publish_time >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) ' +
    'GROUP BY DATE_FORMAT(chen_publish_time, "%Y-%m-%d") ORDER BY chen_date ASC'
  );

  const chenDailyMap = new Map();
  chenDailyRows.forEach(function (chenRow) {
    chenDailyMap.set(String(chenRow.chen_date).slice(0, 10), chenNum(chenRow.chen_count));
  });

  const chenArticleDaily = [];
  for (let chenDay = 6; chenDay >= 0; chenDay -= 1) {
    const chenDate = new Date();
    chenDate.setHours(0, 0, 0, 0);
    chenDate.setDate(chenDate.getDate() - chenDay);
    const chenKey = chenDate.getFullYear() + '-' +
      String(chenDate.getMonth() + 1).padStart(2, '0') + '-' +
      String(chenDate.getDate()).padStart(2, '0');
    chenArticleDaily.push({
      chen_date: (chenDate.getMonth() + 1) + '-' + String(chenDate.getDate()).padStart(2, '0'),
      chen_count: chenDailyMap.get(chenKey) || 0
    });
  }

  // 点赞量前 5 的图文，供仪表盘横向柱状图使用
  const [chenTopRows] = await chenPool.query(
    'SELECT chen_title, chen_likes FROM chen_article ORDER BY chen_likes DESC, chen_id ASC LIMIT 5'
  );

  const chenUser = chenUserRows[0] || {};
  const chenArticle = chenArticleRows[0] || {};

  return {
    chen_user_total: chenNum(chenUser.chen_total),
    chen_user_admin: chenNum(chenUser.chen_admin),
    chen_user_active: chenNum(chenUser.chen_active),
    chen_user_disabled: chenNum(chenUser.chen_disabled),
    chen_article_total: chenNum(chenArticle.chen_total),
    chen_article_ai: chenNum(chenArticle.chen_ai),
    chen_like_total: chenNum(chenLikeRows[0] && chenLikeRows[0].chen_total),
    chen_kb_file_total: chenNum(chenFileRows[0] && chenFileRows[0].chen_total),
    chen_kb_chunk_total: chenNum(chenChunkRows[0] && chenChunkRows[0].chen_total),
    chen_weather_update_time: chenWeatherRows[0] ? chenWeatherRows[0].chen_update_time : null,
    chen_forecast_total: chenNum(chenForecastRows[0] && chenForecastRows[0].chen_total),
    chen_user_status: [
      { chen_name: '正常账号', chen_value: chenNum(chenUser.chen_active) },
      { chen_name: '停用账号', chen_value: chenNum(chenUser.chen_disabled) }
    ],
    chen_article_daily: chenArticleDaily,
    chen_top_articles: chenTopRows.map(function (chenRow) {
      return { chen_title: chenRow.chen_title, chen_likes: chenNum(chenRow.chen_likes) };
    }),
    chen_server_time: new Date()
  };
}

module.exports = { chenGetStats };
