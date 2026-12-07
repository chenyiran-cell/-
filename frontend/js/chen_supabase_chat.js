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
  // 云端 Edge Function 是否仍可用：一旦调用失败就永久降级到本机接口，避免每次都等超时
  let chenCloudOk = true;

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
        '你好，我是 AI 聊天助手，优先调用云端 Edge Function，云端不可用时自动走本机接口。可以帮你介绍大连天气、解释代码，或聊聊任何话题。', false);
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

  // 调用 Supabase Edge Function（域名不可用时 invoke 会立即 reject，由调用方降级）
  async function chen_callCloud(chenMessages) {
    const chenRes = await chenClient.functions.invoke(chenFunctionName, {
      body: {
        chen_messages: chenMessages,
        chen_username: (chenUser && chenUser.chen_username) || 'guest'
      }
    });
    if (chenRes.error) {
      throw new Error(chenRes.error.message || '云端函数返回错误');
    }
    const chenResult = chenRes.data || {};
    if (chenResult.code !== 0 || !chenResult.data || !chenResult.data.chen_reply) {
      throw new Error(chenResult.msg || '云端函数未返回有效内容');
    }
    return chenResult.data.chen_reply;
  }

  // 降级通道：本机 Express 的 /api/chat/send
  async function chen_callLocal(chenMessages) {
    const chenResponse = await fetch('/api/chat/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chen_messages: chenMessages })
    });
    const chenResult = await chenResponse.json();
    if (chenResult.code !== 0 || !chenResult.data || !chenResult.data.chen_reply) {
      throw new Error(chenResult.msg || '本机接口未返回有效内容');
    }
    return chenResult.data.chen_reply;
  }

  // 调用 Edge Function，失败自动降级到本机接口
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

    const chenMessages = chenHistory.slice(-chenMaxHistory);

    try {
      let chenReply = '';
      let chenUsedCloud = false;

      if (chenCloudOk) {
        try {
          chenReply = await chen_callCloud(chenMessages);
          chenUsedCloud = true;
        } catch (chenCloudErr) {
          chenCloudOk = false;
          chenFnEl.textContent = chenFunctionName + '（云端不可用，已降级本机接口）';
          console.warn('【Supabase 聊天】云端函数调用失败，降级本机接口：', chenCloudErr);
        }
      }

      if (!chenReply) {
        chenReply = await chen_callLocal(chenMessages);
      }

      if (chenLoadingBubble.parentNode) {
        chenLoadingBubble.parentNode.remove();
      }

      chen_appendMessage('assistant', chenReply, false);
      chenHistory.push({ role: 'assistant', content: chenReply });
      chen_saveHistory();

      console.log('【Supabase 聊天】回复来源：' + (chenUsedCloud ? 'Supabase Edge Function' : '本机 /api/chat/send'));
    } catch (chenErr) {
      if (chenLoadingBubble.parentNode) {
        chenLoadingBubble.parentNode.remove();
      }
      chenHistory.pop();
      chen_saveHistory();
      chen_appendMessage('assistant', '请求失败：' + chenErr.message, true);
      console.error('【Supabase 聊天】请求失败：', chenErr);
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
