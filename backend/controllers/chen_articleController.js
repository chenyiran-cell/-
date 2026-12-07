// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
// 功能：图文列表接口控制器（MVC 的 C）：列表搜索、账号点赞、AI 生成图文

const chenArticleModel = require('../models/chen_articleModel');
const chenArticleAiModel = require('../models/chen_articleAiModel');
const chenWeatherLiveModel = require('../models/chen_weatherLiveModel');

// 校验账号格式
function chenCheckUsername(chenUsername) {
  return /^[A-Za-z0-9_]{3,20}$/.test(chenUsername);
}

// 图文列表（支持关键字搜索与账号偏好排序）
async function chenList(chenReq, chenRes) {
  try {
    const chenKeyword = String(chenReq.query.chen_keyword || '').trim();
    const chenUsername = String(chenReq.query.chen_username || '').trim();
    const chenData = await chenArticleModel.chenGetArticleList(
      chenKeyword,
      chenCheckUsername(chenUsername) ? chenUsername : ''
    );
    console.log('【图文列表】关键字：' + (chenKeyword || '无') +
      ' | 账号：' + (chenUsername || '未登录') + ' | 返回 ' + chenData.length + ' 条');
    chenRes.json({ code: 0, msg: '请求成功', data: chenData });
  } catch (chenErr) {
    console.error('【图文列表】查询失败：', chenErr);
    chenRes.status(500).json({ code: 500, msg: '查询图文列表失败：' + chenErr.message, data: null });
  }
}

// 图文详情
async function chenDetail(chenReq, chenRes) {
  try {
    const chenId = Number(chenReq.params.chenId);
    if (!chenId) {
      return chenRes.json({ code: 400, msg: '图文编号不合法', data: null });
    }
    const chenData = await chenArticleModel.chenGetArticleById(chenId);
    if (!chenData) {
      return chenRes.json({ code: 404, msg: '图文不存在', data: null });
    }
    chenRes.json({ code: 0, msg: '请求成功', data: chenData });
  } catch (chenErr) {
    chenRes.status(500).json({ code: 500, msg: '查询图文详情失败：' + chenErr.message, data: null });
  }
}

// 点赞 / 取消点赞
async function chenLike(chenReq, chenRes) {
  const chenArticleId = Number(chenReq.body && chenReq.body.chen_article_id);
  const chenUsername = String((chenReq.body && chenReq.body.chen_username) || '').trim();

  if (!chenArticleId) {
    return chenRes.json({ code: 400, msg: '请提供图文编号', data: null });
  }
  if (!chenCheckUsername(chenUsername)) {
    return chenRes.json({ code: 400, msg: '请先登录后再点赞', data: null });
  }

  try {
    const chenArticle = await chenArticleModel.chenGetArticleById(chenArticleId);
    if (!chenArticle) {
      return chenRes.json({ code: 404, msg: '图文不存在', data: null });
    }
    const chenData = await chenArticleModel.chenToggleLike(chenArticleId, chenUsername);
    console.log('【图文点赞】账号：' + chenUsername + ' | 图文：' + chenArticleId +
      ' | 状态：' + (chenData.chen_liked ? '已点赞' : '已取消') + ' | 总数：' + chenData.chen_likes);
    chenRes.json({ code: 0, msg: chenData.chen_liked ? '点赞成功' : '已取消点赞', data: chenData });
  } catch (chenErr) {
    console.error('【图文点赞】操作失败：', chenErr);
    chenRes.json({ code: 500, msg: '点赞失败：' + chenErr.message, data: null });
  }
}

// AI 生成最新图文（结合实时天气）
async function chenGenerate(chenReq, chenRes) {
  const chenUsername = String((chenReq.body && chenReq.body.chen_username) || '').trim();

  try {
    // 生成前先确保天气数据是实时的（10 分钟内缓存直接复用）
    try {
      await chenWeatherLiveModel.chenRefreshWeather(false);
    } catch (chenWeatherErr) {
      console.warn('【AI 图文】刷新天气失败，使用库内天气：' + chenWeatherErr.message);
    }

    const chenRows = await chenArticleAiModel.chenGenerateArticles(
      chenCheckUsername(chenUsername) ? chenUsername : ''
    );
    chenRes.json({
      code: 0,
      msg: '已生成 ' + chenRows.length + ' 篇 AI 图文',
      data: { chen_count: chenRows.length, chen_articles: chenRows }
    });
  } catch (chenErr) {
    console.error('【AI 图文】生成失败：', chenErr);
    chenRes.json({ code: 500, msg: 'AI 图文生成失败：' + chenErr.message, data: null });
  }
}

// 当前账号点赞过的图文（个人中心使用，按点赞时间倒序）
async function chenLikedList(chenReq, chenRes) {
  const chenUsername = String(chenReq.query.chen_username || '').trim();

  if (!chenCheckUsername(chenUsername)) {
    return chenRes.json({ code: 400, msg: '请先登录后查看点赞记录', data: null });
  }

  try {
    const chenData = await chenArticleModel.chenGetLikedArticles(chenUsername);
    console.log('【我的点赞】账号：' + chenUsername + ' | 共 ' + chenData.length + ' 条');
    chenRes.json({ code: 0, msg: '请求成功', data: chenData });
  } catch (chenErr) {
    console.error('【我的点赞】查询失败：', chenErr);
    chenRes.json({ code: 500, msg: '查询点赞记录失败：' + chenErr.message, data: null });
  }
}

module.exports = { chenList, chenDetail, chenLike, chenGenerate, chenLikedList };
