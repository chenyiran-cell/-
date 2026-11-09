// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
// 功能：数据库连接测试模型层，使用用户提交的账号密码临时建立连接

const mysql = require('mysql2/promise');

async function chenTestConnection(chenUser, chenPassword, chenHost) {
  const chenConnection = await mysql.createConnection({
    host: chenHost || process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: chenUser,
    password: chenPassword,
    connectTimeout: 5000
  });

  try {
    const [chenVersionRows] = await chenConnection.query('SELECT VERSION() AS chen_version');
    const [chenDbRows] = await chenConnection.query('SHOW DATABASES');
    return {
      chenVersion: chenVersionRows[0].chen_version,
      chenDatabases: chenDbRows.map(function (chenItem) {
        return chenItem.Database;
      })
    };
  } finally {
    await chenConnection.end();
  }
}

module.exports = { chenTestConnection };
