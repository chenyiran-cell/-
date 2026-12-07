// 姓名：陈依然 | 学号：24001010703 | 时间：2026-12-07 | 大模型：DeepSeek-V4-Flash
// 功能：AI 新闻列表接口控制器（MVC 的 C）：关键字搜索、分类筛选、分页

const chenNewsModel = require('../models/chen_newsModel');

const CHEN_CATEGORIES = ['大模型', '产品应用', '研究前沿', '行业动态', '政策与治理'];

// 新闻列表
async function chenList(chenReq, chenRes) {
  try {
    const chenKeyword = String(chenReq.query.chen_keyword || '').trim().slice(0, 32);
    const chenCategory = String(chenReq.query.chen_category || '').trim();

    if (chenCategory && chenCategory !== 'all' && CHEN_CATEGORIES.indexOf(chenCategory) < 0) {
      return chenRes.json({ code: 400, msg: '分类不合法', data: null });
    }

    const chenPageSize = Math.min(Math.max(Number(chenReq.query.chen_page_size) || 5, 1), 20);
    const chenPage = Math.max(Number(chenReq.query.chen_page) || 1, 1);
    const chenOffset = (chenPage - 1) * chenPageSize;

    const chenData = await chenNewsModel.chenGetNewsList(
      chenKeyword,
      chenCategory === 'all' ? '' : chenCategory,
      chenOffset,
      chenPageSize
    );

    console.log('【AI新闻】关键字：' + (chenKeyword || '无') +
      ' | 分类：' + (chenCategory || '全部') +
      ' | 第 ' + chenPage + ' 页 | 命中 ' + chenData.chen_total + ' 条');

    chenRes.json({
      code: 0,
      msg: '请求成功',
      data: {
        chen_total: chenData.chen_total,
        chen_page: chenPage,
        chen_page_size: chenPageSize,
        chen_total_page: Math.max(Math.ceil(chenData.chen_total / chenPageSize), 1),
        chen_list: chenData.chen_list
      }
    });
  } catch (chenErr) {
    console.error('【AI新闻】查询失败：', chenErr);
    chenRes.status(500).json({ code: 500, msg: '查询新闻列表失败：' + chenErr.message, data: null });
  }
}

module.exports = { chenList };
