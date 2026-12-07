// 姓名：陈依然 | 学号：24001010703 | 时间：2026-12-07 | 大模型：DeepSeek-V4-Flash
// 功能：AI 新闻数据模型（MVC 的 M）：分页查询本机 MySQL 的 chen_ai_news 表

const chenPool = require('../config/chen_db');

// 把 tags 字段（逗号分隔）转成数组
function chenSplitTags(chenTags) {
  return String(chenTags || '')
    .split(',')
    .map(function (chenTag) {
      return chenTag.trim();
    })
    .filter(Boolean);
}

// 新闻列表：置顶优先 + 发布时间倒序 + 关键字/分类筛选 + 分页
async function chenGetNewsList(chenKeyword, chenCategory, chenOffset, chenLimit) {
  const chenWhere = [];
  const chenParams = [];

  if (chenKeyword) {
    chenWhere.push('(chen_title LIKE ? OR chen_summary LIKE ? OR chen_content LIKE ?)');
    const chenLike = '%' + chenKeyword + '%';
    chenParams.push(chenLike, chenLike, chenLike);
  }
  if (chenCategory) {
    chenWhere.push('chen_category = ?');
    chenParams.push(chenCategory);
  }

  const chenWhereSql = chenWhere.length ? ' WHERE ' + chenWhere.join(' AND ') : '';

  const [chenCountRows] = await chenPool.query(
    'SELECT COUNT(*) AS chen_total FROM chen_ai_news' + chenWhereSql,
    chenParams
  );
  const chenTotal = chenCountRows[0].chen_total;

  const [chenRows] = await chenPool.query(
    'SELECT * FROM chen_ai_news' + chenWhereSql +
      ' ORDER BY chen_is_top DESC, chen_published_at DESC, chen_id DESC LIMIT ? OFFSET ?',
    chenParams.concat([chenLimit, chenOffset])
  );

  return {
    chen_total: chenTotal,
    chen_list: chenRows.map(function (chenRow) {
      return {
        chen_id: chenRow.chen_id,
        chen_title: chenRow.chen_title,
        chen_summary: chenRow.chen_summary,
        chen_content: chenRow.chen_content,
        chen_category: chenRow.chen_category,
        chen_source: chenRow.chen_source,
        chen_author: chenRow.chen_author,
        chen_tags: chenSplitTags(chenRow.chen_tags),
        chen_view_count: chenRow.chen_view_count,
        chen_is_top: chenRow.chen_is_top === 1,
        chen_published_at: chenRow.chen_published_at
      };
    })
  };
}

module.exports = { chenGetNewsList };
