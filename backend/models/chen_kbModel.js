// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-12 | 大模型：DeepSeek-V4-Flash
// 功能：知识库数据模型层（文件表与文本片段表的读写）

const chenPool = require('../config/chen_db');

// 新增知识库文件记录（按账号归属），返回主键
async function chenInsertFile(chenFile, chenUsername) {
  const [chenResult] = await chenPool.query(
    'INSERT INTO chen_kb_file (chen_username, chen_file_name, chen_file_type, chen_file_size, chen_saved_name, chen_chunk_count, chen_status, chen_upload_time) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())',
    [chenUsername, chenFile.chen_file_name, chenFile.chen_file_type, chenFile.chen_file_size,
     chenFile.chen_saved_name, chenFile.chen_chunk_count, chenFile.chen_status]
  );
  return chenResult.insertId;
}

// 批量新增文本片段
async function chenInsertChunks(chenFileId, chenChunks) {
  if (chenChunks.length === 0) {
    return;
  }
  const chenValues = chenChunks.map(function (chenText, chenIndex) {
    return [chenFileId, chenIndex + 1, chenText];
  });
  await chenPool.query(
    'INSERT INTO chen_kb_chunk (chen_file_id, chen_chunk_index, chen_content) VALUES ?',
    [chenValues]
  );
}

// 查询指定账号的文件（按上传时间倒序）
async function chenListFiles(chenUsername) {
  const [chenRows] = await chenPool.query(
    'SELECT * FROM chen_kb_file WHERE chen_username = ? ORDER BY chen_upload_time DESC, chen_id DESC',
    [chenUsername]
  );
  return chenRows;
}

// 查询指定账号的全部文本片段（联表带出文件名，供关键词检索）
async function chenListAllChunks(chenUsername) {
  const [chenRows] = await chenPool.query(
    'SELECT c.chen_id, c.chen_file_id, c.chen_chunk_index, c.chen_content, f.chen_file_name ' +
    'FROM chen_kb_chunk c INNER JOIN chen_kb_file f ON c.chen_file_id = f.chen_id ' +
    'WHERE f.chen_username = ?',
    [chenUsername]
  );
  return chenRows;
}

// 删除指定账号的指定文件及其全部文本片段，返回被删除的文件记录
async function chenDeleteFile(chenFileId, chenUsername) {
  const [chenRows] = await chenPool.query(
    'SELECT * FROM chen_kb_file WHERE chen_id = ? AND chen_username = ?',
    [chenFileId, chenUsername]
  );
  if (chenRows.length === 0) {
    return null;
  }
  await chenPool.query('DELETE FROM chen_kb_chunk WHERE chen_file_id = ?', [chenFileId]);
  await chenPool.query('DELETE FROM chen_kb_file WHERE chen_id = ?', [chenFileId]);
  return chenRows[0];
}

module.exports = {
  chenInsertFile,
  chenInsertChunks,
  chenListFiles,
  chenListAllChunks,
  chenDeleteFile
};
