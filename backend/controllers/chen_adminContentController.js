// 姓名：陈依然 | 学号：24001010703 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 功能：后台内容管理控制器（图文、天气预报的列表搜索分页与增删改，含字段校验）

const chenAdminContentModel = require('../models/chen_adminContentModel');

const chenPageSize = 8;

function chenToInt(chenValue, chenDefault) {
  const chenNumber = Number(chenValue);
  return Number.isFinite(chenNumber) ? chenNumber : chenDefault;
}

// 统一整理分页参数
function chenReadPage(chenReq) {
  let chenPage = chenToInt(chenReq.query.chen_page, 1);
  if (chenPage < 1) {
    chenPage = 1;
  }
  return {
    chenKeyword: String(chenReq.query.chen_keyword || '').trim(),
    chenPage: chenPage,
    chenOffset: (chenPage - 1) * chenPageSize
  };
}

// 统一组装分页响应
function chenPageResult(chenData, chenPage, chenKeyword, chenRows) {
  const chenTotalPage = Math.max(1, Math.ceil(chenData.chen_total / chenPageSize));
  const chenNowPage = Math.min(chenPage, chenTotalPage);
  return {
    chen_list: chenRows || chenData.chen_list,
    chen_total: chenData.chen_total,
    chen_page: chenNowPage,
    chen_page_size: chenPageSize,
    chen_total_page: chenTotalPage,
    chen_keyword: chenKeyword
  };
}

// ============ 图文管理 ============

// 图文列表（搜索 + 分页）
async function chenArticleList(chenReq, chenRes) {
  try {
    const chenQuery = chenReadPage(chenReq);
    const chenData = await chenAdminContentModel.chenListArticlePage(
      chenQuery.chenKeyword, chenPageSize, chenQuery.chenOffset
    );
    chenRes.json({
      code: 0,
      msg: '查询成功',
      data: chenPageResult(chenData, chenQuery.chenPage, chenQuery.chenKeyword)
    });
  } catch (chenErr) {
    console.error('【后台图文】列表查询失败：', chenErr);
    chenRes.json({ code: 500, msg: '查询图文失败：' + chenErr.message, data: null });
  }
}

// 校验并整理图文表单
function chenReadArticleForm(chenBody) {
  const chenTitle = String(chenBody.chen_title || '').trim();
  const chenSummary = String(chenBody.chen_summary || '').trim();
  const chenContent = String(chenBody.chen_content || '').trim();

  if (chenTitle.length < 2 || chenTitle.length > 64) {
    return { chenError: '标题需为 2-64 个字符' };
  }
  if (chenSummary.length < 2 || chenSummary.length > 255) {
    return { chenError: '摘要需为 2-255 个字符' };
  }
  if (chenContent.length < 5) {
    return { chenError: '详细内容不能少于 5 个字符' };
  }

  return {
    chenFields: {
      chen_title: chenTitle,
      chen_summary: chenSummary,
      chen_content: chenContent.slice(0, 500),
      chen_image: String(chenBody.chen_image || 'weather_sunny.jpg').trim(),
      chen_author: String(chenBody.chen_author || '陈依然').trim().slice(0, 32),
      chen_views: Math.max(0, chenToInt(chenBody.chen_views, 0)),
      chen_likes: Math.max(0, chenToInt(chenBody.chen_likes, 0)),
      chen_publish_time: String(chenBody.chen_publish_time || '').trim() || new Date(),
      chen_sort: Math.max(0, chenToInt(chenBody.chen_sort, 0))
    }
  };
}

// 新增图文
async function chenArticleAdd(chenReq, chenRes) {
  const chenForm = chenReadArticleForm(chenReq.body || {});
  if (chenForm.chenError) {
    return chenRes.json({ code: 400, msg: chenForm.chenError, data: null });
  }

  try {
    const chenId = await chenAdminContentModel.chenAddArticle(chenForm.chenFields);
    chenRes.json({ code: 0, msg: '图文已新增（编号 ' + chenId + '）', data: { chen_id: chenId } });
  } catch (chenErr) {
    console.error('【后台图文】新增失败：', chenErr);
    chenRes.json({ code: 500, msg: '新增图文失败：' + chenErr.message, data: null });
  }
}

// 修改图文
async function chenArticleUpdate(chenReq, chenRes) {
  const chenId = Number(chenReq.params.chenId);
  if (!chenId) {
    return chenRes.json({ code: 400, msg: '图文编号不正确', data: null });
  }

  const chenForm = chenReadArticleForm(chenReq.body || {});
  if (chenForm.chenError) {
    return chenRes.json({ code: 400, msg: chenForm.chenError, data: null });
  }

  try {
    const chenRows = await chenAdminContentModel.chenUpdateArticle(chenId, chenForm.chenFields);
    if (chenRows === 0) {
      return chenRes.json({ code: 404, msg: '图文不存在或内容未变化', data: null });
    }
    chenRes.json({ code: 0, msg: '图文已更新（' + chenRows + ' 行受影响）', data: { chen_id: chenId } });
  } catch (chenErr) {
    console.error('【后台图文】修改失败：', chenErr);
    chenRes.json({ code: 500, msg: '修改图文失败：' + chenErr.message, data: null });
  }
}

// 删除图文
async function chenArticleDelete(chenReq, chenRes) {
  const chenId = Number(chenReq.params.chenId);
  if (!chenId) {
    return chenRes.json({ code: 400, msg: '图文编号不正确', data: null });
  }

  try {
    const chenRows = await chenAdminContentModel.chenDeleteArticle(chenId);
    if (chenRows === 0) {
      return chenRes.json({ code: 404, msg: '图文不存在', data: null });
    }
    chenRes.json({ code: 0, msg: '图文已删除（编号 ' + chenId + '）', data: { chen_id: chenId } });
  } catch (chenErr) {
    console.error('【后台图文】删除失败：', chenErr);
    chenRes.json({ code: 500, msg: '删除图文失败：' + chenErr.message, data: null });
  }
}

// ============ 天气预报管理 ============

// 预报列表（搜索 + 分页）
async function chenForecastList(chenReq, chenRes) {
  try {
    const chenQuery = chenReadPage(chenReq);
    const chenData = await chenAdminContentModel.chenListForecastPage(
      chenQuery.chenKeyword, chenPageSize, chenQuery.chenOffset
    );
    chenRes.json({
      code: 0,
      msg: '查询成功',
      data: chenPageResult(chenData, chenQuery.chenPage, chenQuery.chenKeyword)
    });
  } catch (chenErr) {
    console.error('【后台预报】列表查询失败：', chenErr);
    chenRes.json({ code: 500, msg: '查询预报失败：' + chenErr.message, data: null });
  }
}

// 校验并整理预报表单
function chenReadForecastForm(chenBody) {
  const chenCity = String(chenBody.chen_city || '大连').trim();
  const chenDayLabel = String(chenBody.chen_day_label || '').trim();
  const chenCond = String(chenBody.chen_cond || '').trim();
  const chenLow = chenToInt(chenBody.chen_temp_low, 0);
  const chenHigh = chenToInt(chenBody.chen_temp_high, 0);

  if (!chenCity || chenCity.length > 32) {
    return { chenError: '城市名称不能为空且不超过 32 个字符' };
  }
  if (!chenDayLabel || chenDayLabel.length > 16) {
    return { chenError: '日期标签不能为空且不超过 16 个字符' };
  }
  if (!chenCond || chenCond.length > 32) {
    return { chenError: '天气状况不能为空且不超过 32 个字符' };
  }
  if (chenLow < -40 || chenHigh > 60 || chenLow > chenHigh) {
    return { chenError: '温度需在 -40~60 之间，且最低温度不能高于最高温度' };
  }

  return {
    chenFields: {
      chen_city: chenCity,
      chen_day_label: chenDayLabel,
      chen_cond: chenCond,
      chen_temp_low: chenLow,
      chen_temp_high: chenHigh,
      chen_icon: String(chenBody.chen_icon || 'weather_sunny.jpg').trim(),
      chen_sort: Math.max(0, chenToInt(chenBody.chen_sort, 0))
    }
  };
}

// 新增预报
async function chenForecastAdd(chenReq, chenRes) {
  const chenForm = chenReadForecastForm(chenReq.body || {});
  if (chenForm.chenError) {
    return chenRes.json({ code: 400, msg: chenForm.chenError, data: null });
  }

  try {
    const chenId = await chenAdminContentModel.chenAddForecast(chenForm.chenFields);
    chenRes.json({ code: 0, msg: '预报已新增（编号 ' + chenId + '）', data: { chen_id: chenId } });
  } catch (chenErr) {
    console.error('【后台预报】新增失败：', chenErr);
    chenRes.json({ code: 500, msg: '新增预报失败：' + chenErr.message, data: null });
  }
}

// 修改预报
async function chenForecastUpdate(chenReq, chenRes) {
  const chenId = Number(chenReq.params.chenId);
  if (!chenId) {
    return chenRes.json({ code: 400, msg: '预报编号不正确', data: null });
  }

  const chenForm = chenReadForecastForm(chenReq.body || {});
  if (chenForm.chenError) {
    return chenRes.json({ code: 400, msg: chenForm.chenError, data: null });
  }

  try {
    const chenRows = await chenAdminContentModel.chenUpdateForecast(chenId, chenForm.chenFields);
    if (chenRows === 0) {
      return chenRes.json({ code: 404, msg: '预报不存在或内容未变化', data: null });
    }
    chenRes.json({ code: 0, msg: '预报已更新（' + chenRows + ' 行受影响）', data: { chen_id: chenId } });
  } catch (chenErr) {
    console.error('【后台预报】修改失败：', chenErr);
    chenRes.json({ code: 500, msg: '修改预报失败：' + chenErr.message, data: null });
  }
}

// 删除预报
async function chenForecastDelete(chenReq, chenRes) {
  const chenId = Number(chenReq.params.chenId);
  if (!chenId) {
    return chenRes.json({ code: 400, msg: '预报编号不正确', data: null });
  }

  try {
    const chenRows = await chenAdminContentModel.chenDeleteForecast(chenId);
    if (chenRows === 0) {
      return chenRes.json({ code: 404, msg: '预报不存在', data: null });
    }
    chenRes.json({ code: 0, msg: '预报已删除（编号 ' + chenId + '）', data: { chen_id: chenId } });
  } catch (chenErr) {
    console.error('【后台预报】删除失败：', chenErr);
    chenRes.json({ code: 500, msg: '删除预报失败：' + chenErr.message, data: null });
  }
}

module.exports = {
  chenArticleList,
  chenArticleAdd,
  chenArticleUpdate,
  chenArticleDelete,
  chenForecastList,
  chenForecastAdd,
  chenForecastUpdate,
  chenForecastDelete
};
