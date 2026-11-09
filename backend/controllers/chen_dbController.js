// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
// 功能：数据库连接测试控制器，返回连接成功信息或失败原因

const chenDbModel = require('../models/chen_dbModel');

async function chenTest(chenReq, chenRes) {
  const chenUser = (chenReq.body && chenReq.body.chen_username) || '';
  const chenPassword = (chenReq.body && chenReq.body.chen_password) || '';
  const chenHost = (chenReq.body && chenReq.body.chen_host) || '';

  if (!chenUser) {
    return chenRes.json({ code: 400, msg: '用户名不能为空', data: null });
  }

  try {
    const chenResult = await chenDbModel.chenTestConnection(chenUser, chenPassword, chenHost);
    chenRes.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        chen_user: chenUser,
        chen_host: chenHost || process.env.DB_HOST || '127.0.0.1',
        chen_version: chenResult.chenVersion,
        chen_databases: chenResult.chenDatabases
      }
    });
  } catch (chenErr) {
    chenRes.json({
      code: 500,
      msg: '数据库连接失败：' + chenErr.message,
      data: null
    });
  }
}

module.exports = { chenTest };
