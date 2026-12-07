// 姓名：陈依然 | 学号：24001010703 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 功能：后台内容管理数据模型层（图文、天气预报两个实体的搜索、分页与增删改查）

const chenPool = require('../config/chen_db');

// 统计总数并返回当前页数据
async function chenQueryPage(chenSqlCount, chenSqlList, chenWhere, chenOrder, chenParams, chenLimit, chenOffset) {
  const [chenCountRows] = await chenPool.query(chenSqlCount + chenWhere, chenParams);
  const [chenRows] = await chenPool.query(
    chenSqlList + chenWhere + chenOrder + ' LIMIT ? OFFSET ?',
    chenParams.concat([chenLimit, chenOffset])
  );
  return { chen_list: chenRows, chen_total: chenCountRows[0].chen_total };
}

// ============ 图文（chen_article） ============

// 图文分页列表：标题 / 摘要 / 作者模糊搜索
async function chenListArticlePage(chenKeyword, chenLimit, chenOffset) {
  let chenWhere = '';
  const chenParams = [];

  if (chenKeyword) {
    chenWhere = ' WHERE chen_title LIKE ? OR chen_summary LIKE ? OR chen_author LIKE ?';
    const chenLike = '%' + chenKeyword + '%';
    chenParams.push(chenLike, chenLike, chenLike);
  }

  return chenQueryPage(
    'SELECT COUNT(*) AS chen_total FROM chen_article',
    'SELECT chen_id, chen_title, chen_summary, chen_author, chen_image, chen_views, chen_likes, chen_publish_time, chen_sort, chen_ai FROM chen_article',
    chenWhere,
    ' ORDER BY chen_sort ASC, chen_id ASC',
    chenParams,
    chenLimit,
    chenOffset
  );
}

// 新增图文，返回新主键
async function chenAddArticle(chenFields) {
  const [chenResult] = await chenPool.query(
    'INSERT INTO chen_article (chen_title, chen_summary, chen_content, chen_image, chen_author, chen_views, chen_likes, chen_publish_time, chen_sort, chen_ai) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)',
    [
      chenFields.chen_title,
      chenFields.chen_summary,
      chenFields.chen_content,
      chenFields.chen_image,
      chenFields.chen_author,
      chenFields.chen_views,
      chenFields.chen_likes,
      chenFields.chen_publish_time,
      chenFields.chen_sort
    ]
  );
  return chenResult.insertId;
}

// 修改图文（只更新传入的字段）
async function chenUpdateArticle(chenId, chenFields) {
  const chenSets = [];
  const chenValues = [];

  [
    'chen_title', 'chen_summary', 'chen_content', 'chen_image',
    'chen_author', 'chen_views', 'chen_likes', 'chen_publish_time', 'chen_sort'
  ].forEach(function (chenKey) {
    if (chenFields[chenKey] !== undefined && chenFields[chenKey] !== null) {
      chenSets.push(chenKey + ' = ?');
      chenValues.push(chenFields[chenKey]);
    }
  });

  if (chenSets.length === 0) {
    return 0;
  }

  chenValues.push(chenId);
  const [chenResult] = await chenPool.query(
    'UPDATE chen_article SET ' + chenSets.join(', ') + ' WHERE chen_id = ?',
    chenValues
  );
  return chenResult.affectedRows;
}

// 删除图文，同时清理该图文的点赞记录
async function chenDeleteArticle(chenId) {
  await chenPool.query('DELETE FROM chen_article_like WHERE chen_article_id = ?', [chenId]);
  const [chenResult] = await chenPool.query('DELETE FROM chen_article WHERE chen_id = ?', [chenId]);
  return chenResult.affectedRows;
}

// ============ 天气预报（chen_weather_forecast） ============

// 预报分页列表：天气状况 / 日期标签 / 城市模糊搜索
async function chenListForecastPage(chenKeyword, chenLimit, chenOffset) {
  let chenWhere = '';
  const chenParams = [];

  if (chenKeyword) {
    chenWhere = ' WHERE chen_cond LIKE ? OR chen_day_label LIKE ? OR chen_city LIKE ?';
    const chenLike = '%' + chenKeyword + '%';
    chenParams.push(chenLike, chenLike, chenLike);
  }

  return chenQueryPage(
    'SELECT COUNT(*) AS chen_total FROM chen_weather_forecast',
    'SELECT chen_id, chen_city, chen_day_label, chen_cond, chen_temp_low, chen_temp_high, chen_icon, chen_sort FROM chen_weather_forecast',
    chenWhere,
    ' ORDER BY chen_sort ASC, chen_id ASC',
    chenParams,
    chenLimit,
    chenOffset
  );
}

// 新增预报，返回新主键
async function chenAddForecast(chenFields) {
  const [chenResult] = await chenPool.query(
    'INSERT INTO chen_weather_forecast (chen_city, chen_day_label, chen_cond, chen_temp_low, chen_temp_high, chen_icon, chen_sort) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?)',
    [
      chenFields.chen_city,
      chenFields.chen_day_label,
      chenFields.chen_cond,
      chenFields.chen_temp_low,
      chenFields.chen_temp_high,
      chenFields.chen_icon,
      chenFields.chen_sort
    ]
  );
  return chenResult.insertId;
}

// 修改预报
async function chenUpdateForecast(chenId, chenFields) {
  const chenSets = [];
  const chenValues = [];

  ['chen_city', 'chen_day_label', 'chen_cond', 'chen_temp_low', 'chen_temp_high', 'chen_icon', 'chen_sort']
    .forEach(function (chenKey) {
      if (chenFields[chenKey] !== undefined && chenFields[chenKey] !== null) {
        chenSets.push(chenKey + ' = ?');
        chenValues.push(chenFields[chenKey]);
      }
    });

  if (chenSets.length === 0) {
    return 0;
  }

  chenValues.push(chenId);
  const [chenResult] = await chenPool.query(
    'UPDATE chen_weather_forecast SET ' + chenSets.join(', ') + ' WHERE chen_id = ?',
    chenValues
  );
  return chenResult.affectedRows;
}

// 删除预报
async function chenDeleteForecast(chenId) {
  const [chenResult] = await chenPool.query('DELETE FROM chen_weather_forecast WHERE chen_id = ?', [chenId]);
  return chenResult.affectedRows;
}

module.exports = {
  chenListArticlePage,
  chenAddArticle,
  chenUpdateArticle,
  chenDeleteArticle,
  chenListForecastPage,
  chenAddForecast,
  chenUpdateForecast,
  chenDeleteForecast
};
