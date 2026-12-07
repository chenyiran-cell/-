// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-16 | 大模型：DeepSeek-V4-Flash
// 功能：商业评论情感分类模型层（解析 Excel 评论、调用大模型批量分类）

const chenXlsx = require('xlsx');
const chenChatModel = require('./chen_chatModel');

// 从 Excel 中读取评论内容（自动识别“评论内容”列或取每行最长的文本）
function chenParseExcel(chenFilePath) {
  const chenBook = chenXlsx.readFile(chenFilePath);
  const chenSheetName = chenBook.SheetNames[0];
  const chenSheet = chenBook.Sheets[chenSheetName];
  const chenRows = chenXlsx.utils.sheet_to_json(chenSheet, { header: 1, defval: '' });

  const chenResult = [];
  chenRows.forEach(function (chenRow, chenRowIndex) {
    let chenText = '';
    chenRow.forEach(function (chenCell) {
      const chenValue = String(chenCell || '').trim();
      if (chenValue.length > chenText.length) {
        chenText = chenValue;
      }
    });

    // 跳过表头行与空行
    if (chenText.length < 4) {
      return;
    }
    if (chenRowIndex === 0 && /评论内容|评论|内容|review/i.test(chenText) && chenText.length < 12) {
      return;
    }

    chenResult.push({ chen_index: chenResult.length + 1, chen_content: chenText });
  });

  return chenResult;
}

// 把大模型返回内容解析为分类结果数组
function chenParseSentiments(chenReply) {
  const chenMatch = chenReply.match(/\[[\s\S]*\]/);
  if (!chenMatch) {
    throw new Error('大模型未返回合法的 JSON 数组');
  }

  const chenList = JSON.parse(chenMatch[0]);
  return chenList.map(function (chenItem) {
    const chenRaw = String(chenItem.sentiment || chenItem.label || '').trim();
    let chenSentiment = '中评';
    if (/好评|正面|positive|good/i.test(chenRaw)) {
      chenSentiment = '好评';
    } else if (/差评|负面|negative|bad/i.test(chenRaw)) {
      chenSentiment = '差评';
    }
    return { chen_index: Number(chenItem.index), chen_sentiment: chenSentiment };
  });
}

// 分批调用大模型进行情感分类，同时记录发送与接收的原始数据
async function chenClassify(chenReviews) {
  const chenBatchSize = 10;
  const chenResults = [];
  const chenLlmLogs = [];

  for (let chenStart = 0; chenStart < chenReviews.length; chenStart += chenBatchSize) {
    const chenBatch = chenReviews.slice(chenStart, chenStart + chenBatchSize);
    const chenDialog = chenBatch.map(function (chenItem) {
      return chenItem.chen_index + '. ' + chenItem.chen_content;
    }).join('\n');

    const chenMessages = [
      {
        role: 'system',
        content: '你是商业评论情感分类助手。请判断每条评论的情感倾向，只能分为“好评”“中评”“差评”三类。' +
          '只输出 JSON 数组，不要输出任何解释，格式为：[{"index":1,"sentiment":"好评"}]'
      },
      {
        role: 'user',
        content: '请对以下评论逐条分类（index 使用评论前的编号）：\n' + chenDialog
      }
    ];

    const chenReply = await chenChatModel.chenRequest(chenMessages, 0.2);
    const chenParsed = chenParseSentiments(chenReply.chen_reply);

    chenBatch.forEach(function (chenReview) {
      const chenHit = chenParsed.find(function (chenItem) {
        return chenItem.chen_index === chenReview.chen_index;
      });
      chenResults.push({
        chen_index: chenReview.chen_index,
        chen_content: chenReview.chen_content,
        chen_sentiment: chenHit ? chenHit.chen_sentiment : '中评'
      });
    });

    chenLlmLogs.push({
      chen_request: chenMessages,
      chen_response: chenReply.chen_reply
    });
  }

  return { chenItems: chenResults, chenLlmLogs: chenLlmLogs };
}

module.exports = { chenParseExcel, chenClassify };
