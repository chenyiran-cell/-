// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-16 | 大模型：DeepSeek-V4-Flash
// 功能：商业评论情感分类控制器

const fs = require('fs');
const chenReviewModel = require('../models/chen_reviewModel');

// 从分类结果中挑选精选评论：好评 3 条、差评 3 条、中评 2 条
function chenPickSelected(chenItems) {
  const chenGroups = { 好评: [], 中评: [], 差评: [] };
  chenItems.forEach(function (chenItem) {
    chenGroups[chenItem.chen_sentiment].push(chenItem);
  });

  const chenSelected = [];
  chenGroups['好评'].slice(0, 3).forEach(function (chenItem) {
    chenSelected.push({ chen_sentiment: '好评', chen_index: chenItem.chen_index, chen_content: chenItem.chen_content });
  });
  chenGroups['差评'].slice(0, 3).forEach(function (chenItem) {
    chenSelected.push({ chen_sentiment: '差评', chen_index: chenItem.chen_index, chen_content: chenItem.chen_content });
  });
  chenGroups['中评'].slice(0, 2).forEach(function (chenItem) {
    chenSelected.push({ chen_sentiment: '中评', chen_index: chenItem.chen_index, chen_content: chenItem.chen_content });
  });
  return chenSelected;
}

// 上传 Excel 并完成情感分类
async function chenAnalyze(chenReq, chenRes) {
  if (!chenReq.file) {
    return chenRes.json({ code: 400, msg: '请选择要分析的 Excel 文件', data: null });
  }

  const chenFilePath = chenReq.file.path;

  try {
    const chenReviews = chenReviewModel.chenParseExcel(chenFilePath).slice(0, 60);

    if (chenReviews.length === 0) {
      return chenRes.json({ code: 400, msg: 'Excel 中未读取到评论内容，请检查文件格式', data: null });
    }

    const chenResult = await chenReviewModel.chenClassify(chenReviews);

    const chenCounts = { chen_good: 0, chen_mid: 0, chen_bad: 0 };
    chenResult.chenItems.forEach(function (chenItem) {
      if (chenItem.chen_sentiment === '好评') {
        chenCounts.chen_good += 1;
      } else if (chenItem.chen_sentiment === '差评') {
        chenCounts.chen_bad += 1;
      } else {
        chenCounts.chen_mid += 1;
      }
    });

    chenRes.json({
      code: 0,
      msg: '评论情感分析完成',
      data: {
        chen_file_name: chenReq.file.originalname,
        chen_total: chenResult.chenItems.length,
        chen_counts: chenCounts,
        chen_items: chenResult.chenItems,
        chen_selected: chenPickSelected(chenResult.chenItems),
        chen_llm_logs: chenResult.chenLlmLogs
      }
    });
  } catch (chenErr) {
    console.error('【评论分析】分析失败：', chenErr);
    chenRes.json({ code: 500, msg: '评论分析失败：' + chenErr.message, data: null });
  } finally {
    // 解析完成后删除临时上传文件
    fs.unlink(chenFilePath, function () {});
  }
}

module.exports = { chenAnalyze };
