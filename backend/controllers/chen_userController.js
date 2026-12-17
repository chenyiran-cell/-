// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
// 功能：用户注册登录与管理员管理控制器

const crypto = require('crypto');
const chenUserModel = require('../models/chen_userModel');
const chenAdminStatsModel = require('../models/chen_adminStatsModel');

// 管理员固定账号
const CHEN_ADMIN_NAME = '24001010703';
const CHEN_ADMIN_PASSWORD = '24001010703';

// 管理员登录会话（内存保存，30 分钟有效）
const chenAdminSessions = new Map();

function chenSha256(chenText) {
  return crypto.createHash('sha256').update(String(chenText)).digest('hex');
}

function chenCheckUsername(chenUsername) {
  return /^[A-Za-z0-9_]{3,20}$/.test(chenUsername);
}

// 注册
async function chenRegister(chenReq, chenRes) {
  const chenUsername = String((chenReq.body && chenReq.body.chen_username) || '').trim();
  const chenPassword = String((chenReq.body && chenReq.body.chen_password) || '');
  const chenConfirm = String((chenReq.body && chenReq.body.chen_confirm) || '');

  if (!chenCheckUsername(chenUsername)) {
    return chenRes.json({ code: 400, msg: '账号需为 3-20 位字母、数字或下划线', data: null });
  }
  if (chenPassword.length < 6) {
    return chenRes.json({ code: 400, msg: '密码长度不能少于 6 位', data: null });
  }
  if (chenPassword !== chenConfirm) {
    return chenRes.json({ code: 400, msg: '两次输入的密码不一致', data: null });
  }

  try {
    const chenExist = await chenUserModel.chenFindByUsername(chenUsername);
    if (chenExist) {
      return chenRes.json({ code: 400, msg: '该账号已被使用，请更换', data: null });
    }

    const chenId = await chenUserModel.chenCreate(chenUsername, chenSha256(chenPassword));
    chenRes.json({
      code: 0,
      msg: '注册成功，请使用新账号登录',
      data: { chen_id: chenId, chen_username: chenUsername }
    });
  } catch (chenErr) {
    console.error('【用户】注册失败：', chenErr);
    chenRes.json({ code: 500, msg: '注册失败：' + chenErr.message, data: null });
  }
}

// 登录（chen_encrypted 为 true 时，前端已用 SHA-256 处理密码）
async function chenLogin(chenReq, chenRes) {
  const chenUsername = String((chenReq.body && chenReq.body.chen_username) || '').trim();
  const chenPassword = String((chenReq.body && chenReq.body.chen_password) || '');
  const chenEncrypted = !!(chenReq.body && chenReq.body.chen_encrypted);

  if (!chenUsername || !chenPassword) {
    return chenRes.json({ code: 400, msg: '账号和密码不能为空', data: null });
  }

  try {
    const chenUser = await chenUserModel.chenFindByUsername(chenUsername);
    if (!chenUser) {
      return chenRes.json({ code: 400, msg: '账号或密码错误', data: null });
    }

    const chenInputHash = chenEncrypted ? chenPassword.toLowerCase() : chenSha256(chenPassword);
    if (chenInputHash !== chenUser.chen_password) {
      return chenRes.json({ code: 400, msg: '账号或密码错误', data: null });
    }

    if (chenUser.chen_status !== 'active') {
      return chenRes.json({ code: 403, msg: '该账号已被注销，无法登录', data: null });
    }

    chenRes.json({
      code: 0,
      msg: '登录成功',
      data: {
        chen_id: chenUser.chen_id,
        chen_username: chenUser.chen_username,
        chen_role: chenUser.chen_role,
        chen_encrypted: chenEncrypted
      }
    });
  } catch (chenErr) {
    console.error('【用户】登录失败：', chenErr);
    chenRes.json({ code: 500, msg: '登录失败：' + chenErr.message, data: null });
  }
}

// 管理员登录
async function chenAdminLogin(chenReq, chenRes) {
  const chenUsername = String((chenReq.body && chenReq.body.chen_username) || '').trim();
  const chenPassword = String((chenReq.body && chenReq.body.chen_password) || '');

  if (chenUsername !== CHEN_ADMIN_NAME || chenPassword !== CHEN_ADMIN_PASSWORD) {
    return chenRes.json({ code: 403, msg: '管理员账号或密码不正确', data: null });
  }

  try {
    const chenAdmin = await chenUserModel.chenFindByUsername(CHEN_ADMIN_NAME);
    if (!chenAdmin || chenAdmin.chen_role !== 'admin') {
      return chenRes.json({ code: 403, msg: '管理员账号不存在或无权限', data: null });
    }

    const chenToken = crypto.randomBytes(16).toString('hex');
    chenAdminSessions.set(chenToken, Date.now() + 30 * 60 * 1000);

    chenRes.json({
      code: 0,
      msg: '管理员登录成功',
      data: { chen_token: chenToken, chen_username: CHEN_ADMIN_NAME }
    });
  } catch (chenErr) {
    console.error('【管理员】登录失败：', chenErr);
    chenRes.json({ code: 500, msg: '管理员登录失败：' + chenErr.message, data: null });
  }
}

// 校验管理员令牌
function chenCheckToken(chenToken) {
  if (!chenToken || !chenAdminSessions.has(chenToken)) {
    return false;
  }
  if (chenAdminSessions.get(chenToken) < Date.now()) {
    chenAdminSessions.delete(chenToken);
    return false;
  }
  return true;
}

// 管理员查看账号：支持账号名模糊搜索与分页（每页最多 10 个），查看前自动重排编号
async function chenAdminList(chenReq, chenRes) {
  try {
    await chenUserModel.chenRenumber();

    const chenKeyword = String(chenReq.query.chen_keyword || '').trim();
    const chenPageSize = 10;
    let chenPage = Number(chenReq.query.chen_page) || 1;
    if (chenPage < 1) {
      chenPage = 1;
    }

    const chenData = await chenUserModel.chenListPage(
      chenKeyword,
      chenPageSize,
      (chenPage - 1) * chenPageSize
    );

    const chenTotalPage = Math.max(1, Math.ceil(chenData.chen_total / chenPageSize));
    if (chenPage > chenTotalPage) {
      chenPage = chenTotalPage;
    }

    chenRes.json({
      code: 0,
      msg: '查询成功',
      data: {
        chen_list: chenData.chen_list,
        chen_total: chenData.chen_total,
        chen_page: chenPage,
        chen_page_size: chenPageSize,
        chen_total_page: chenTotalPage,
        chen_keyword: chenKeyword
      }
    });
  } catch (chenErr) {
    chenRes.json({ code: 500, msg: '查询账号失败：' + chenErr.message, data: null });
  }
}

// 管理员修改账号
async function chenAdminUpdate(chenReq, chenRes) {
  const chenId = Number(chenReq.params.chenId);
  const chenUsername = String((chenReq.body && chenReq.body.chen_username) || '').trim();
  const chenStatus = String((chenReq.body && chenReq.body.chen_status) || '').trim();
  const chenPassword = String((chenReq.body && chenReq.body.chen_password) || '');

  if (!chenId) {
    return chenRes.json({ code: 400, msg: '账号编号不正确', data: null });
  }
  if (chenUsername && !chenCheckUsername(chenUsername)) {
    return chenRes.json({ code: 400, msg: '账号需为 3-20 位字母、数字或下划线', data: null });
  }
  if (chenStatus && ['active', 'disabled'].indexOf(chenStatus) === -1) {
    return chenRes.json({ code: 400, msg: '状态参数不正确', data: null });
  }
  if (chenPassword && chenPassword.length < 6) {
    return chenRes.json({ code: 400, msg: '新密码长度不能少于 6 位', data: null });
  }

  try {
    const chenUser = await chenUserModel.chenFindById(chenId);
    if (!chenUser) {
      return chenRes.json({ code: 404, msg: '账号不存在', data: null });
    }

    if (chenUsername && chenUsername !== chenUser.chen_username) {
      const chenExist = await chenUserModel.chenFindByUsername(chenUsername);
      if (chenExist) {
        return chenRes.json({ code: 400, msg: '该账号名已被占用', data: null });
      }
    }

    // 管理员账号状态固定为正常，不允许被禁用或注销
    const chenTargetIsAdmin = chenUser.chen_role === 'admin';
    const chenFinalStatus = chenTargetIsAdmin ? 'active' : (chenStatus || null);

    const chenRows = await chenUserModel.chenUpdate(chenId, {
      chen_username: chenUsername || null,
      chen_status: chenFinalStatus,
      chen_password: chenPassword ? chenSha256(chenPassword) : null
    });

    chenRes.json({ code: 0, msg: '账号已更新（' + chenRows + ' 行受影响）', data: { chen_id: chenId } });
  } catch (chenErr) {
    console.error('【管理员】修改账号失败：', chenErr);
    chenRes.json({ code: 500, msg: '修改账号失败：' + chenErr.message, data: null });
  }
}

// 管理员注销（删除）账号
async function chenAdminDelete(chenReq, chenRes) {
  const chenId = Number(chenReq.params.chenId);

  if (!chenId) {
    return chenRes.json({ code: 400, msg: '账号编号不正确', data: null });
  }

  try {
    const chenUser = await chenUserModel.chenFindById(chenId);
    if (!chenUser) {
      return chenRes.json({ code: 404, msg: '账号不存在', data: null });
    }
    if (chenUser.chen_role === 'admin') {
      return chenRes.json({ code: 403, msg: '管理员账号不允许注销', data: null });
    }

    await chenUserModel.chenDelete(chenId);

    // 删除后立即重排编号，让剩余账号编号保持连续
    try {
      await chenUserModel.chenRenumber();
    } catch (chenRenumberErr) {
      console.error('【管理员】账号重编号失败：', chenRenumberErr);
    }

    chenRes.json({ code: 0, msg: '账号已注销：' + chenUser.chen_username, data: { chen_id: chenId } });
  } catch (chenErr) {
    console.error('【管理员】注销账号失败：', chenErr);
    chenRes.json({ code: 500, msg: '注销账号失败：' + chenErr.message, data: null });
  }
}

// 管理员仪表盘统计
async function chenAdminStats(chenReq, chenRes) {  try {
    const chenData = await chenAdminStatsModel.chenGetStats();
    chenRes.json({ code: 0, msg: '查询成功', data: chenData });
  } catch (chenErr) {
    chenRes.json({ code: 500, msg: '查询统计数据失败：' + chenErr.message, data: null });
  }
}

// 清空仪表盘统计缓存（后台任意写操作命中时调用，保证刷新立即看到新数据）
function chenClearAdminStatsCache() {
  chenAdminStatsModel.chenClearStatsCache();
}

// 管理员新增账号（后台账号管理的新增功能）
async function chenAdminAdd(chenReq, chenRes) {
  const chenUsername = String((chenReq.body && chenReq.body.chen_username) || '').trim();
  const chenPassword = String((chenReq.body && chenReq.body.chen_password) || '');

  if (!chenCheckUsername(chenUsername)) {
    return chenRes.json({ code: 400, msg: '账号需为 3-20 位字母、数字或下划线', data: null });
  }
  if (chenPassword.length < 6) {
    return chenRes.json({ code: 400, msg: '密码长度不能少于 6 位', data: null });
  }

  try {
    const chenExist = await chenUserModel.chenFindByUsername(chenUsername);
    if (chenExist) {
      return chenRes.json({ code: 400, msg: '该账号已存在，请更换', data: null });
    }

    const chenId = await chenUserModel.chenCreate(chenUsername, chenSha256(chenPassword));
    chenRes.json({ code: 0, msg: '账号已新增：' + chenUsername, data: { chen_id: chenId } });
  } catch (chenErr) {
    console.error('【管理员】新增账号失败：', chenErr);
    chenRes.json({ code: 500, msg: '新增账号失败：' + chenErr.message, data: null });
  }
}

// 个人中心：按账号名读取账号资料与点赞数量
async function chenUserInfo(chenReq, chenRes) {
  const chenUsername = String(chenReq.query.chen_username || '').trim();
  if (!chenUsername) {
    return chenRes.json({ code: 400, msg: '缺少账号参数', data: null });
  }

  try {
    const chenUser = await chenUserModel.chenFindByUsername(chenUsername);
    if (!chenUser) {
      return chenRes.json({ code: 404, msg: '账号不存在', data: null });
    }

    chenRes.json({
      code: 0,
      msg: '查询成功',
      data: {
        chen_id: chenUser.chen_id,
        chen_username: chenUser.chen_username,
        chen_role: chenUser.chen_role,
        chen_status: chenUser.chen_status,
        chen_created_time: chenUser.chen_created_time
      }
    });
  } catch (chenErr) {
    chenRes.json({ code: 500, msg: '查询账号资料失败：' + chenErr.message, data: null });
  }
}

// 个人中心：修改密码（校验原密码后写入新摘要）
async function chenUserPassword(chenReq, chenRes) {
  const chenUsername = String((chenReq.body && chenReq.body.chen_username) || '').trim();
  const chenOldPassword = String((chenReq.body && chenReq.body.chen_old_password) || '');
  const chenNewPassword = String((chenReq.body && chenReq.body.chen_new_password) || '');
  const chenEncrypted = !!(chenReq.body && chenReq.body.chen_encrypted);

  if (!chenUsername || !chenOldPassword || !chenNewPassword) {
    return chenRes.json({ code: 400, msg: '账号、原密码和新密码都不能为空', data: null });
  }
  if (chenNewPassword.length < 6) {
    return chenRes.json({ code: 400, msg: '新密码长度不能少于 6 位', data: null });
  }

  try {
    const chenUser = await chenUserModel.chenFindByUsername(chenUsername);
    if (!chenUser) {
      return chenRes.json({ code: 404, msg: '账号不存在', data: null });
    }

    const chenOldHash = chenEncrypted ? chenOldPassword.toLowerCase() : chenSha256(chenOldPassword);
    if (chenOldHash !== chenUser.chen_password) {
      return chenRes.json({ code: 400, msg: '原密码不正确', data: null });
    }

    const chenRows = await chenUserModel.chenUpdate(chenUser.chen_id, {
      chen_password: chenSha256(chenNewPassword)
    });
    chenRes.json({ code: 0, msg: '密码已修改（' + chenRows + ' 行受影响）', data: { chen_id: chenUser.chen_id } });
  } catch (chenErr) {
    console.error('【个人中心】修改密码失败：', chenErr);
    chenRes.json({ code: 500, msg: '修改密码失败：' + chenErr.message, data: null });
  }
}

module.exports = {
  chenRegister,
  chenLogin,
  chenAdminLogin,
  chenAdminStats,
  chenAdminList,
  chenAdminUpdate,
  chenAdminDelete,
  chenAdminAdd,
  chenUserInfo,
  chenUserPassword,
  chenCheckToken,
  chenClearAdminStatsCache
};
