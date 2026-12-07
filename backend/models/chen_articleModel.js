// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
// 功能：图文列表数据模型层（MVC 的 M），支持关键字搜索、账号点赞与个性化排序

const chenPool = require('../config/chen_db');

// 偏好关键词库：命中即作为兴趣标签
const CHEN_TOPICS = [
  '晴', '雨', '雪', '风', '雾', '降温', '升温', '海边', '晚霞', '晨跑', '日落', '日出',
  '出行', '保暖', '防晒', '自驾', '旅游', '摄影', '安全', '海鲜', '星海广场', '滨海路',
  '金石滩', '东港', '渔人码头', '老虎滩', '温泉', '滑雪', '穿衣', '空气'
];

// 把文本切成关键词集合（主题词 + 中文二元组）
function chenExtractTokens(chenText) {
  const chenSet = new Set();
  const chenStr = String(chenText || '');

  CHEN_TOPICS.forEach(function (chenTopic) {
    if (chenStr.indexOf(chenTopic) >= 0) {
      chenSet.add(chenTopic);
    }
  });

  const chenSegments = chenStr.replace(/[^\u4e00-\u9fa5]+/g, ' ').trim().split(/\s+/);
  chenSegments.forEach(function (chenSegment) {
    for (let chenIndex = 0; chenIndex < chenSegment.length - 1; chenIndex++) {
      chenSet.add(chenSegment.slice(chenIndex, chenIndex + 2));
    }
  });

  return chenSet;
}

// 查询图文列表：chenKeyword 关键字过滤，chenUsername 用于点赞状态与偏好排序
async function chenGetArticleList(chenKeyword, chenUsername) {
  let chenSql = 'SELECT * FROM chen_article';
  const chenParams = [];

  if (chenKeyword) {
    chenSql += ' WHERE chen_title LIKE ? OR chen_summary LIKE ? OR chen_content LIKE ? OR chen_author LIKE ?';
    const chenLike = '%' + chenKeyword + '%';
    chenParams.push(chenLike, chenLike, chenLike, chenLike);
  }

  const [chenRows] = await chenPool.query(chenSql, chenParams);

  // 当前账号点过赞的图文
  let chenLikedIds = [];
  if (chenUsername) {
    const [chenLikeRows] = await chenPool.query(
      'SELECT chen_article_id FROM chen_article_like WHERE chen_username = ?',
      [chenUsername]
    );
    chenLikedIds = chenLikeRows.map(function (chenItem) {
      return chenItem.chen_article_id;
    });
  }

  // 根据已点赞图文提取兴趣词权重
  const chenWeight = new Map();
  if (chenLikedIds.length > 0) {
    const [chenLikedArticles] = await chenPool.query(
      'SELECT chen_title, chen_summary, chen_content FROM chen_article WHERE chen_id IN (?)',
      [chenLikedIds]
    );
    chenLikedArticles.forEach(function (chenArticle) {
      const chenTokens = chenExtractTokens(
        chenArticle.chen_title + ' ' + chenArticle.chen_summary + ' ' + chenArticle.chen_content
      );
      chenTokens.forEach(function (chenToken) {
        chenWeight.set(chenToken, (chenWeight.get(chenToken) || 0) + 1);
      });
    });
  }

  // 计算每篇图文的兴趣得分
  const chenResult = chenRows.map(function (chenRow) {
    let chenScore = 0;
    if (chenWeight.size > 0 && chenLikedIds.indexOf(chenRow.chen_id) < 0) {
      const chenTokens = chenExtractTokens(
        chenRow.chen_title + ' ' + chenRow.chen_summary + ' ' + chenRow.chen_content
      );
      chenTokens.forEach(function (chenToken) {
        chenScore += chenWeight.get(chenToken) || 0;
      });
    }
    return Object.assign({}, chenRow, {
      chen_liked: chenLikedIds.indexOf(chenRow.chen_id) >= 0,
      chen_score: chenScore
    });
  });

  // 兴趣得分高的排前面，同分保持原展示顺序
  chenResult.sort(function (chenA, chenB) {
    if (chenB.chen_score !== chenA.chen_score) {
      return chenB.chen_score - chenA.chen_score;
    }
    return chenA.chen_sort - chenB.chen_sort;
  });

  return chenResult;
}

// 按主键查询单条图文
async function chenGetArticleById(chenId) {
  const [chenRows] = await chenPool.query(
    'SELECT * FROM chen_article WHERE chen_id = ? LIMIT 1',
    [chenId]
  );
  return chenRows[0] || null;
}

// 查询某个账号的点赞记录
async function chenGetUserLikes(chenUsername) {
  const [chenRows] = await chenPool.query(
    'SELECT chen_article_id FROM chen_article_like WHERE chen_username = ? ORDER BY chen_like_time DESC',
    [chenUsername]
  );
  return chenRows;
}

// 点赞 / 取消点赞（同一账号对同一篇图文只能点一次）
async function chenToggleLike(chenArticleId, chenUsername) {
  const [chenExistRows] = await chenPool.query(
    'SELECT chen_id FROM chen_article_like WHERE chen_article_id = ? AND chen_username = ? LIMIT 1',
    [chenArticleId, chenUsername]
  );

  let chenLiked = false;
  if (chenExistRows.length > 0) {
    await chenPool.query('DELETE FROM chen_article_like WHERE chen_id = ?', [chenExistRows[0].chen_id]);
    await chenPool.query('UPDATE chen_article SET chen_likes = GREATEST(chen_likes - 1, 0) WHERE chen_id = ?', [chenArticleId]);
    chenLiked = false;
  } else {
    await chenPool.query(
      'INSERT INTO chen_article_like (chen_article_id, chen_username, chen_like_time) VALUES (?, ?, ?)',
      [chenArticleId, chenUsername, new Date()]
    );
    await chenPool.query('UPDATE chen_article SET chen_likes = chen_likes + 1 WHERE chen_id = ?', [chenArticleId]);
    chenLiked = true;
  }

  const [chenRows] = await chenPool.query('SELECT chen_likes FROM chen_article WHERE chen_id = ?', [chenArticleId]);
  return {
    chen_article_id: chenArticleId,
    chen_username: chenUsername,
    chen_liked: chenLiked,
    chen_likes: chenRows.length > 0 ? chenRows[0].chen_likes : 0
  };
}

// 查询某个账号点赞过的图文（按点赞时间倒序）
async function chenGetLikedArticles(chenUsername) {
  const [chenRows] = await chenPool.query(
    'SELECT chen_article.chen_id, chen_article.chen_title, chen_article.chen_summary, ' +
    'chen_article.chen_image, chen_article.chen_author, chen_article.chen_likes, ' +
    'chen_article.chen_publish_time, chen_article_like.chen_like_time ' +
    'FROM chen_article_like INNER JOIN chen_article ON chen_article_like.chen_article_id = chen_article.chen_id ' +
    'WHERE chen_article_like.chen_username = ? ORDER BY chen_article_like.chen_like_time DESC',
    [chenUsername]
  );
  return chenRows;
}

// 批量插入 AI 生成的图文，并只保留最近 24 篇 AI 图文
async function chenInsertAiArticles(chenList) {
  const [chenMaxRows] = await chenPool.query('SELECT IFNULL(MAX(chen_sort), 0) AS chen_max FROM chen_article');
  let chenSort = chenMaxRows[0].chen_max;
  const chenIds = [];

  for (const chenItem of chenList) {
    chenSort += 1;
    const [chenInsertResult] = await chenPool.query(
      'INSERT INTO chen_article (chen_title, chen_summary, chen_content, chen_image, chen_author, chen_views, chen_likes, chen_publish_time, chen_sort, chen_ai) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)',
      [
        chenItem.chen_title, chenItem.chen_summary, chenItem.chen_content, chenItem.chen_image,
        chenItem.chen_author, chenItem.chen_views, chenItem.chen_likes, chenItem.chen_publish_time, chenSort
      ]
    );
    chenIds.push(chenInsertResult.insertId);
  }

  // 只保留最新 24 篇 AI 图文，避免列表无限增长
  await chenPool.query(
    'DELETE FROM chen_article WHERE chen_ai = 1 AND chen_id NOT IN ' +
    '(SELECT chen_id FROM (SELECT chen_id FROM chen_article WHERE chen_ai = 1 ORDER BY chen_id DESC LIMIT 24) chen_keep)'
  );
  await chenPool.query(
    'DELETE FROM chen_article_like WHERE chen_article_id NOT IN (SELECT chen_id FROM chen_article)'
  );

  if (chenIds.length === 0) {
    return [];
  }
  const [chenRows] = await chenPool.query('SELECT * FROM chen_article WHERE chen_id IN (?) ORDER BY chen_sort ASC', [chenIds]);
  return chenRows;
}

module.exports = {
  chenGetArticleList,
  chenGetArticleById,
  chenGetUserLikes,
  chenGetLikedArticles,
  chenToggleLike,
  chenInsertAiArticles
};
