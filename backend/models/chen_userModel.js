// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
// 功能：用户账号数据模型层

const chenPool = require('../config/chen_db');

// 按账号查询
async function chenFindByUsername(chenUsername) {
  const [chenRows] = await chenPool.query(
    'SELECT * FROM chen_user WHERE chen_username = ? LIMIT 1',
    [chenUsername]
  );
  return chenRows[0] || null;
}

// 按主键查询
async function chenFindById(chenId) {
  const [chenRows] = await chenPool.query(
    'SELECT * FROM chen_user WHERE chen_id = ? LIMIT 1',
    [chenId]
  );
  return chenRows[0] || null;
}

// 新增账号
async function chenCreate(chenUsername, chenPasswordHash) {
  const [chenResult] = await chenPool.query(
    "INSERT INTO chen_user (chen_username, chen_password, chen_role, chen_status, chen_created_time) VALUES (?, ?, 'user', 'active', NOW())",
    [chenUsername, chenPasswordHash]
  );
  return chenResult.insertId;
}

// 分页查询账号（支持按账号名模糊搜索，不返回密码摘要）
async function chenListPage(chenKeyword, chenLimit, chenOffset) {
  let chenWhere = '';
  const chenParams = [];

  if (chenKeyword) {
    chenWhere = ' WHERE chen_username LIKE ?';
    chenParams.push('%' + chenKeyword + '%');
  }

  const [chenCountRows] = await chenPool.query(
    'SELECT COUNT(*) AS chen_total FROM chen_user' + chenWhere,
    chenParams
  );

  const [chenRows] = await chenPool.query(
    'SELECT chen_id, chen_username, chen_role, chen_status, chen_created_time FROM chen_user' +
    chenWhere + ' ORDER BY chen_id ASC LIMIT ? OFFSET ?',
    chenParams.concat([chenLimit, chenOffset])
  );

  return {
    chen_list: chenRows,
    chen_total: chenCountRows[0].chen_total
  };
}

// 更新账号（按需更新用户名 / 状态 / 密码）
async function chenUpdate(chenId, chenFields) {
  const chenSets = [];
  const chenValues = [];

  if (chenFields.chen_username) {
    chenSets.push('chen_username = ?');
    chenValues.push(chenFields.chen_username);
  }
  if (chenFields.chen_status) {
    chenSets.push('chen_status = ?');
    chenValues.push(chenFields.chen_status);
  }
  if (chenFields.chen_password) {
    chenSets.push('chen_password = ?');
    chenValues.push(chenFields.chen_password);
  }

  if (chenSets.length === 0) {
    return 0;
  }

  chenValues.push(chenId);
  const [chenResult] = await chenPool.query(
    'UPDATE chen_user SET ' + chenSets.join(', ') + ' WHERE chen_id = ?',
    chenValues
  );
  return chenResult.affectedRows;
}

// 删除账号
async function chenDelete(chenId) {
  const [chenResult] = await chenPool.query('DELETE FROM chen_user WHERE chen_id = ?', [chenId]);
  return chenResult.affectedRows;
}

// 重新编号：让账号编号从 1 开始连续（删除账号后消除空缺）
async function chenRenumber() {
  const chenConn = await chenPool.getConnection();
  try {
    const [chenRows] = await chenConn.query('SELECT chen_id FROM chen_user ORDER BY chen_id ASC');
    let chenExpected = 1;

    await chenConn.beginTransaction();
    for (const chenRow of chenRows) {
      if (chenRow.chen_id !== chenExpected) {
        await chenConn.query(
          'UPDATE chen_user SET chen_id = ? WHERE chen_id = ?',
          [chenExpected, chenRow.chen_id]
        );
      }
      chenExpected += 1;
    }
    await chenConn.commit();

    // 重置自增起点，保证下次注册的编号紧接着当前最大编号
    await chenConn.query('ALTER TABLE chen_user AUTO_INCREMENT = ' + chenExpected);
    return chenRows.length;
  } catch (chenErr) {
    await chenConn.rollback();
    throw chenErr;
  } finally {
    chenConn.release();
  }
}

module.exports = {
  chenFindByUsername,
  chenFindById,
  chenCreate,
  chenListPage,
  chenUpdate,
  chenDelete,
  chenRenumber
};
