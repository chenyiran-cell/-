// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-12 | 大模型：DeepSeek-V4-Flash
// 功能：知识库控制器（文件上传解析、文件列表、基于知识库的问答）

const fs = require('fs');
const path = require('path');
const chenKbModel = require('../models/chen_kbModel');
const chenChatModel = require('../models/chen_chatModel');

// 知识库按账号隔离：校验并读取当前账号
function chenCheckUsername(chenUsername) {
  return /^[A-Za-z0-9_]{3,20}$/.test(chenUsername);
}

function chenUsernameOf(chenReq) {
  return String(
    (chenReq.body && chenReq.body.chen_username) ||
    (chenReq.query && chenReq.query.chen_username) ||
    ''
  ).trim();
}

// 文本切片：每片约 500 字，相邻片段重叠 50 字
function chenSplitText(chenText) {
  const chenClean = chenText.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  const chenChunkSize = 500;
  const chenOverlap = 50;
  const chenChunks = [];

  if (!chenClean) {
    return chenChunks;
  }

  let chenStart = 0;
  while (chenStart < chenClean.length) {
    chenChunks.push(chenClean.slice(chenStart, chenStart + chenChunkSize));
    chenStart += chenChunkSize - chenOverlap;
  }
  return chenChunks;
}

// 解析 PDF 文本
async function chenParsePdf(chenFilePath) {
  const { PDFParse } = require('pdf-parse');
  const chenBuffer = fs.readFileSync(chenFilePath);
  const chenParser = new PDFParse({ data: chenBuffer });
  try {
    const chenResult = await chenParser.getText();
    return chenResult.text || '';
  } finally {
    await chenParser.destroy();
  }
}

// 解析 TXT / MD 文本
function chenParsePlain(chenFilePath) {
  return fs.readFileSync(chenFilePath, 'utf8');
}

// 上传并解析知识库文件
// multer 按 latin1 解析上传的文件名，这里还原成正确的 UTF-8 中文名
function chenRealFileName(chenName) {
  if (/[\u4e00-\u9fa5]/.test(chenName)) {
    return chenName;
  }
  const chenUtf8 = Buffer.from(chenName, 'latin1').toString('utf8');
  return /[\u4e00-\u9fa5]/.test(chenUtf8) ? chenUtf8 : chenName;
}

// 上传并解析知识库文件
async function chenUpload(chenReq, chenRes) {
  const chenUsername = chenUsernameOf(chenReq);

  if (!chenReq.file) {
    return chenRes.json({ code: 400, msg: '请选择要上传的 PDF 或 TXT 文件', data: null });
  }

  if (!chenCheckUsername(chenUsername)) {
    fs.unlink(chenReq.file.path, function () {});
    return chenRes.json({ code: 400, msg: '请先登录后再上传文件', data: null });
  }

  const chenFilePath = chenReq.file.path;
  const chenFileName = chenRealFileName(chenReq.file.originalname);
  const chenExt = path.extname(chenFileName).toLowerCase().replace('.', '');

  try {
    const chenText = chenExt === 'pdf'
      ? await chenParsePdf(chenFilePath)
      : chenParsePlain(chenFilePath);

    const chenChunks = chenSplitText(chenText);

    if (chenChunks.length === 0) {
      await chenKbModel.chenInsertFile({
        chen_file_name: chenFileName,
        chen_file_type: chenExt,
        chen_file_size: chenReq.file.size,
        chen_saved_name: chenReq.file.filename,
        chen_chunk_count: 0,
        chen_status: 'failed'
      }, chenUsername);
      return chenRes.json({ code: 500, msg: '未能从文件中解析出有效文字内容', data: null });
    }

    const chenFileId = await chenKbModel.chenInsertFile({
      chen_file_name: chenFileName,
      chen_file_type: chenExt,
      chen_file_size: chenReq.file.size,
      chen_saved_name: chenReq.file.filename,
      chen_chunk_count: chenChunks.length,
      chen_status: 'success'
    }, chenUsername);
    await chenKbModel.chenInsertChunks(chenFileId, chenChunks);

    chenRes.json({
      code: 0,
      msg: '文件上传并解析成功',
      data: {
        chen_id: chenFileId,
        chen_file_name: chenFileName,
        chen_file_type: chenExt,
        chen_file_size: chenReq.file.size,
        chen_chunk_count: chenChunks.length,
        chen_username: chenUsername
      }
    });
  } catch (chenErr) {
    console.error('【知识库】文件解析失败：', chenErr);
    chenRes.json({ code: 500, msg: '文件解析失败：' + chenErr.message, data: null });
  }
}

// 知识库文件列表（仅当前账号）
async function chenFiles(chenReq, chenRes) {
  const chenUsername = chenUsernameOf(chenReq);

  if (!chenCheckUsername(chenUsername)) {
    return chenRes.json({ code: 400, msg: '请先登录后再查看知识库', data: null });
  }

  try {
    const chenData = await chenKbModel.chenListFiles(chenUsername);
    chenRes.json({ code: 0, msg: '请求成功', data: chenData });
  } catch (chenErr) {
    chenRes.status(500).json({ code: 500, msg: '查询知识库文件失败：' + chenErr.message, data: null });
  }
}

// 把问题拆成关键词（英文单词 + 中文双字组合）
function chenBuildTerms(chenQuestion) {
  const chenTerms = [];
  const chenWords = chenQuestion.match(/[a-zA-Z0-9]+/g) || [];
  const chenChinese = chenQuestion.replace(/[^\u4e00-\u9fa5]/g, ' ').split(/\s+/).filter(Boolean);

  chenWords.forEach(function (chenWord) {
    if (chenWord.length >= 2) {
      chenTerms.push(chenWord.toLowerCase());
    }
  });

  chenChinese.forEach(function (chenSegment) {
    if (chenSegment.length <= 2) {
      chenTerms.push(chenSegment);
      return;
    }
    for (let chenI = 0; chenI < chenSegment.length - 1; chenI++) {
      chenTerms.push(chenSegment.slice(chenI, chenI + 2));
    }
  });

  return Array.from(new Set(chenTerms));
}

// 关键词打分检索最相关的知识片段
function chenRetrieve(chenChunks, chenQuestion, chenTopN) {
  const chenTerms = chenBuildTerms(chenQuestion);

  const chenScored = chenChunks.map(function (chenChunk) {
    const chenContent = chenChunk.chen_content.toLowerCase();
    let chenScore = 0;
    chenTerms.forEach(function (chenTerm) {
      if (chenContent.indexOf(chenTerm) !== -1) {
        chenScore += 1;
      }
    });
    return { chenChunk: chenChunk, chenScore: chenScore };
  });

  return chenScored
    .filter(function (chenItem) {
      return chenItem.chenScore > 0;
    })
    .sort(function (chenA, chenB) {
      return chenB.chenScore - chenA.chenScore;
    })
    .slice(0, chenTopN)
    .map(function (chenItem) {
      return chenItem.chenChunk;
    });
}

// 基于知识库的问答
async function chenAsk(chenReq, chenRes) {
  const chenQuestion = String((chenReq.body && chenReq.body.chen_question) || '').trim();
  const chenUsername = chenUsernameOf(chenReq);

  if (!chenQuestion) {
    return chenRes.json({ code: 400, msg: '问题不能为空', data: null });
  }
  if (!chenCheckUsername(chenUsername)) {
    return chenRes.json({ code: 400, msg: '请先登录后再提问', data: null });
  }

  try {
    const chenAllChunks = await chenKbModel.chenListAllChunks(chenUsername);
    const chenHits = chenRetrieve(chenAllChunks, chenQuestion, 4);

    if (chenHits.length === 0) {
      return chenRes.json({
        code: 0,
        msg: '知识库中未找到相关内容',
        data: {
          chen_answer: '抱歉，知识库中暂时没有与该问题相关的内容，建议换一种问法或补充上传相关文档。',
          chen_sources: []
        }
      });
    }

    const chenContext = chenHits.map(function (chenChunk, chenIndex) {
      return '【资料' + (chenIndex + 1) + '｜' + chenChunk.chen_file_name + '】' + chenChunk.chen_content;
    }).join('\n\n');

    const chenMessages = [
      {
        role: 'system',
        content: '你是大连天气服务的专属客服。请严格依据下面提供的知识库资料回答用户问题，使用简体中文，条理清晰、简洁礼貌；资料没有涉及的内容要明确说明“资料中未提及”，不要编造。\n\n' + chenContext
      },
      { role: 'user', content: chenQuestion }
    ];

    const chenResult = await chenChatModel.chenChat(chenMessages);

    chenRes.json({
      code: 0,
      msg: '回答成功',
      data: {
        chen_answer: chenResult.chen_reply,
        chen_sources: chenHits.map(function (chenChunk) {
          return {
            chen_file_name: chenChunk.chen_file_name,
            chen_chunk_index: chenChunk.chen_chunk_index,
            chen_preview: chenChunk.chen_content.slice(0, 80) + '…'
          };
        })
      }
    });
  } catch (chenErr) {
    console.error('【知识库】问答失败：', chenErr);
    chenRes.json({ code: 500, msg: '知识库问答失败：' + chenErr.message, data: null });
  }
}

// 删除知识库文件：同时清理文本片段与磁盘上的原始文件
async function chenRemove(chenReq, chenRes) {
  const chenFileId = Number(chenReq.params.chen_id);
  const chenUsername = chenUsernameOf(chenReq);

  if (!chenFileId) {
    return chenRes.json({ code: 400, msg: '文件编号不正确', data: null });
  }
  if (!chenCheckUsername(chenUsername)) {
    return chenRes.json({ code: 400, msg: '请先登录后再操作', data: null });
  }

  try {
    const chenFile = await chenKbModel.chenDeleteFile(chenFileId, chenUsername);

    if (!chenFile) {
      return chenRes.json({ code: 404, msg: '该文件不存在或已被删除', data: null });
    }

    const chenSavedPath = path.join(__dirname, '..', 'uploads', String(chenFile.chen_saved_name || ''));
    if (chenFile.chen_saved_name && fs.existsSync(chenSavedPath)) {
      fs.unlinkSync(chenSavedPath);
    }

    chenRes.json({
      code: 0,
      msg: '删除成功',
      data: { chen_id: chenFileId, chen_file_name: chenFile.chen_file_name }
    });
  } catch (chenErr) {
    console.error('【知识库】删除文件失败：', chenErr);
    chenRes.json({ code: 500, msg: '删除文件失败：' + chenErr.message, data: null });
  }
}

module.exports = { chenUpload, chenFiles, chenAsk, chenRemove };
