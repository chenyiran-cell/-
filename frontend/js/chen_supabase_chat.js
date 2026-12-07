// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
// 功能：AI 聊天（Supabase 版）——前端通过 supabase-js 调用 Edge Function chen-ai-chat

(function () {
  const chenSupabaseUrl = 'https://mtrrbfaqtzcfndnpqknc.supabase.co';
  const chenSupabaseKey = 'sb_publishable_0THQfWp8T-sRTGkudGl0uQ_4TbxgRfe';
  const chenFunctionName = 'chen-ai-chat';
  const chenMaxHistory = 20;

  // 聊天记录按账号隔离
  let chenUser = null;
  try {
    chenUser = JSON.parse(localStorage.getItem('chen_login_user') || 'null');
  } catch (chenErr) {
    chenUser = null;
  }
  const chenStorageKey = 'chen_supabase_chat_' +
    (chenUser && chenUser.chen_username ? chenUser.chen_username : 'guest');

  const chenBody = document.getElementById('chen_schat_body');
  const chenForm = document.getElementById('chen_schat_form');
  const chenInput = document.getElementById('chen_schat_input');
  const chenSendBtn = document.getElementById('chen_schat_send');
  const chenClearBtn = document.getElementById('chen_schat_clear');
  const chenQuick = document.getElementById('chen_schat_quick');
  const chenFnEl = document.getElementById('chen_schat_fn');

  let chenHistory = [];
  let chenSending = false;

  if (typeof supabase === 'undefined') {
    chenBody.innerHTML = '<div class="chen_chat-msg chen_chat-msg-ai"><div class="chen_chat-bubble">supabase-js 未加载，请检查 js/vendor/supabase-js.min.js</div></div>';
    console.error('【Supabase 聊天】未找到 supabase 全局对象');
    return;
  }

  const chenClient = supabase.createClient(chenSupabaseUrl, chenSupabaseKey);
  chenFnEl.textContent = chenFunctionName;
  console.log('【Supabase 聊天】客户端已创建，函数名：' + chenFunctionName);

  function chen_loadHistory() {
    try {
      const chenSaved = localStorage.getItem(chenStorageKey);
      const chenParsed = chenSaved ? JSON.parse(chenSaved) : null;
      chenHistory = chenParsed && Array.isArray(chenParsed.chen_history) ? chenParsed.chen_history : [];
    } catch (chenErr) {
      console.error('【Supabase 聊天】读取本地记录失败：', chenErr);
      chenHistory = [];
    }
  }

  function chen_saveHistory() {
    try {
      localStorage.setItem(chenStorageKey, JSON.stringify({ chen_history: chenHistory }));
    } catch (chenErr) {
      console.error('【Supabase 聊天】保存本地记录失败：', chenErr);
    }
  }

  function chen_scrollToBottom() {
    chenBody.scrollTop = chenBody.scrollHeight;
  }

  function chen_appendMessage(chenRole, chenText, chenIsError) {
    const chenMsg = document.createElement('div');
    chenMsg.className = 'chen_chat-msg ' +
      (chenRole === 'user' ? 'chen_chat-msg-user' : 'chen_chat-msg-ai') +
      (chenIsError ? ' chen_chat-msg-error' : '');

    const chenBubble = document.createElement('div');
    chenBubble.className = 'chen_chat-bubble';

    if (chenRole === 'user' || chenIsError) {
      chenBubble.textContent = chenText;
    } else {
      chenBubble.innerHTML = window.chen_renderMarkdown(chenText);
    }

    chenMsg.appendChild(chenBubble);
    chenBody.appendChild(chenMsg);
    chen_scrollToBottom();
    return chenBubble;
  }

  function chen_renderHistory() {
    chenBody.innerHTML = '';
    if (chenHistory.length === 0) {
      chen_appendMessage('assistant',
        '你好，我是部署在 Supabase Edge Function 上的 AI 聊天助手，可以帮你介绍大连天气、解释代码，或聊聊任何话题。', false);
      return;
    }
    chenHistory.forEach(function (chenItem) {
      chen_appendMessage(chenItem.role, chenItem.content, false);
    });
  }

  function chen_autoResize() {
    chenInput.style.height = 'auto';
    chenInput.style.height = Math.min(chenInput.scrollHeight, 120) + 'px';
  }

  // 调用 Edge Function
  async function chen_sendMessage(chenText) {
    const chenQuestion = (chenText || '').trim();
    if (!chenQuestion || chenSending) {
      return;
    }

    chenSending = true;
    chenHistory.push({ role: 'user', content: chenQuestion });
    chen_appendMessage('user', chenQuestion, false);
    chen_saveHistory();

    chenInput.value = '';
    chen_autoResize();
    chenSendBtn.disabled = true;
    chenSendBtn.textContent = '思考中';

    const chenLoadingBubble = chen_appendMessage('assistant', 'AI 正在思考…', false);
    chenLoadingBubble.classList.add('chen_chat-loading');

    try {
      const chenRes = await chenClient.functions.invoke(chenFunctionName, {
        body: {
          chen_messages: chenHistory.slice(-chenMaxHistory),
          chen_username: (chenUser && chenUser.chen_username) || 'guest'
        }
      });
      console.log('【Supabase 聊天】Edge Function 返回：', chenRes);

      if (chenLoadingBubble.parentNode) {
        chenLoadingBubble.parentNode.remove();
      }

      if (chenRes.error) {
        console.error('【Supabase 聊天】函数调用失败：', chenRes.error);
        chenHistory.pop();
        chen_saveHistory();
        chen_appendMessage('assistant', '调用失败：' + (chenRes.error.message || chenRes.error), true);
        return;
      }

      const chenResult = chenRes.data || {};
      if (chenResult.code !== 0) {
        chenHistory.pop();
        chen_saveHistory();
        chen_appendMessage('assistant', '请求失败：' + (chenResult.msg || '未知错误'), true);
        console.error('【Supabase 聊天】接口返回异常：', chenResult);
        return;
      }

      const chenReply = chenResult.data.chen_reply;
      chen_appendMessage('assistant', chenReply, false);
      chenHistory.push({ role: 'assistant', content: chenReply });
      chen_saveHistory();
    } catch (chenErr) {
      if (chenLoadingBubble.parentNode) {
        chenLoadingBubble.parentNode.remove();
      }
      chenHistory.pop();
      chen_saveHistory();
      chen_appendMessage('assistant', '网络请求失败：' + chenErr.message, true);
      console.error('【Supabase 聊天】请求异常：', chenErr);
    } finally {
      chenSending = false;
      chenSendBtn.disabled = false;
      chenSendBtn.textContent = '发送';
      chenInput.focus();
    }
  }

  chenForm.addEventListener('submit', function (chenEvent) {
    chenEvent.preventDefault();
    chen_sendMessage(chenInput.value);
  });

  chenInput.addEventListener('keydown', function (chenEvent) {
    if (chenEvent.key === 'Enter' && !chenEvent.shiftKey) {
      chenEvent.preventDefault();
      chen_sendMessage(chenInput.value);
    }
  });

  chenInput.addEventListener('input', chen_autoResize);

  chenQuick.addEventListener('click', function (chenEvent) {
    if (chenEvent.target.classList.contains('chen_chat-chip')) {
      chen_sendMessage(chenEvent.target.textContent);
    }
  });

  chenClearBtn.addEventListener('click', function () {
    chenHistory = [];
    localStorage.removeItem(chenStorageKey);
    chen_renderHistory();
    console.log('【Supabase 聊天】已清空对话与本地记录');
  });

  chen_loadHistory();
  chen_renderHistory();
})();
