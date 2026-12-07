// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-12 | 大模型：DeepSeek-V4-Flash
// 功能：AI 聊天页面逻辑，支持本地持久化聊天记录 + 自动压缩较早对话为摘要

(function () {
  const chen_sendUrl = '/api/chat/send';
  const chen_compressUrl = '/api/chat/compress';
  // 聊天记录按账号隔离，避免不同账号在同一浏览器看到彼此的对话历史
  let chen_chatUser = null;
  try {
    chen_chatUser = JSON.parse(localStorage.getItem('chen_login_user') || 'null');
  } catch (chen_err) {
    chen_chatUser = null;
  }
  const chen_storageKey = 'chen_chat_state_' +
    (chen_chatUser && chen_chatUser.chen_username ? chen_chatUser.chen_username : 'guest');

  // 历史记录超过该条数时触发压缩
  const chen_compressTrigger = 12;
  // 压缩后保留的最近消息条数
  const chen_keepRecent = 6;

  const chen_body = document.getElementById('chen_chat-body');
  const chen_form = document.getElementById('chen_chat-form');
  const chen_input = document.getElementById('chen_input');
  const chen_sendBtn = document.getElementById('chen_send');
  const chen_clearBtn = document.getElementById('chen_clear');
  const chen_quick = document.getElementById('chen_quick');

  // 会话状态：history 为最近对话，summary 为已压缩的早期对话摘要
  let chen_state = { history: [], summary: '' };

  // 读取本地保存的聊天记录
  function chen_loadState() {
    try {
      const chen_saved = localStorage.getItem(chen_storageKey);
      if (chen_saved) {
        const chen_parsed = JSON.parse(chen_saved);
        chen_state.history = Array.isArray(chen_parsed.history) ? chen_parsed.history : [];
        chen_state.summary = chen_parsed.summary || '';
      }
    } catch (chenErr) {
      console.error('【AI 聊天】读取本地聊天记录失败：', chenErr);
    }
  }

  // 保存聊天记录到本地
  function chen_saveState() {
    try {
      localStorage.setItem(chen_storageKey, JSON.stringify(chen_state));
    } catch (chenErr) {
      console.error('【AI 聊天】保存本地聊天记录失败：', chenErr);
    }
  }

  function chen_scrollToBottom() {
    chen_body.scrollTop = chen_body.scrollHeight;
  }

  // 追加一条消息气泡，返回气泡元素（用户气泡按纯文本显示，模型气泡渲染 Markdown）
  function chen_appendMessage(chen_role, chen_text, chen_isError) {
    const chen_msg = document.createElement('div');
    chen_msg.className = 'chen_chat-msg ' +
      (chen_role === 'user' ? 'chen_chat-msg-user' : 'chen_chat-msg-ai') +
      (chen_isError ? ' chen_chat-msg-error' : '');

    const chen_bubble = document.createElement('div');
    chen_bubble.className = 'chen_chat-bubble';

    if (chen_role === 'user') {
      chen_bubble.textContent = chen_text;
    } else if (chen_isError) {
      chen_bubble.textContent = chen_text;
    } else {
      chen_bubble.innerHTML = window.chen_renderMarkdown(chen_text);
    }

    chen_msg.appendChild(chen_bubble);
    chen_body.appendChild(chen_msg);
    chen_scrollToBottom();
    return chen_bubble;
  }

  // 插入压缩提示条（可展开查看摘要）
  function chen_appendSummaryTip(chen_count) {
    const chen_tip = document.createElement('button');
    chen_tip.type = 'button';
    chen_tip.className = 'chen_chat-summary-tip';
    chen_tip.textContent = '较早的 ' + chen_count + ' 条对话已压缩为摘要，点击查看';

    const chen_detail = document.createElement('div');
    chen_detail.className = 'chen_chat-msg chen_chat-msg-ai';
    chen_detail.style.display = 'none';
    const chen_bubble = document.createElement('div');
    chen_bubble.className = 'chen_chat-bubble chen_chat-summary-text';
    chen_bubble.textContent = chen_state.summary;
    chen_detail.appendChild(chen_bubble);

    chen_tip.addEventListener('click', function () {
      chen_detail.style.display = chen_detail.style.display === 'none' ? 'flex' : 'none';
    });

    chen_body.appendChild(chen_tip);
    chen_body.appendChild(chen_detail);
    chen_scrollToBottom();
  }

  // 渲染已保存的历史记录
  function chen_renderHistory() {
    chen_body.innerHTML = '';
    if (chen_state.summary) {
      chen_appendSummaryTip(chen_state.history.length);
    }
    if (chen_state.history.length === 0) {
      chen_appendMessage('assistant',
        '你好，我是 AI 聊天助手，可以帮你介绍大连天气、解释代码，或聊聊任何话题。', false);
      return;
    }
    chen_state.history.forEach(function (chen_item) {
      chen_appendMessage(chen_item.role, chen_item.content, false);
    });
  }

  // 压缩较早的聊天记录
  function chen_compressHistory() {
    if (chen_state.history.length <= chen_compressTrigger) {
      return Promise.resolve(false);
    }

    const chen_oldMessages = chen_state.history.slice(0, chen_state.history.length - chen_keepRecent);

    return fetch(chen_compressUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chen_messages: chen_oldMessages,
        chen_summary: chen_state.summary
      })
    })
      .then(function (chen_res) {
        return chen_res.json();
      })
      .then(function (chen_result) {
        console.log('【AI 聊天】历史压缩接口返回：', chen_result);
        if (chen_result.code !== 0) {
          console.error('【AI 聊天】历史压缩失败：', chen_result.msg);
          return false;
        }
        chen_state.summary = chen_result.data.chen_summary;
        chen_state.history = chen_state.history.slice(-chen_keepRecent);
        chen_saveState();

        chen_body.innerHTML = '';
        chen_appendSummaryTip(chen_result.data.chen_compressed_count);
        chen_state.history.forEach(function (chen_item) {
          chen_appendMessage(chen_item.role, chen_item.content, false);
        });
        return true;
      })
      .catch(function (chenErr) {
        console.error('【AI 聊天】历史压缩请求失败：', chenErr);
        return false;
      });
  }

  function chen_autoResize() {
    chen_input.style.height = 'auto';
    chen_input.style.height = Math.min(chen_input.scrollHeight, 120) + 'px';
  }

  // 发送消息
  function chen_sendMessage(chen_text) {
    const chen_question = (chen_text || '').trim();
    if (!chen_question) {
      return;
    }

    const chen_userMessage = { role: 'user', content: chen_question };
    chen_state.history.push(chen_userMessage);
    chen_appendMessage('user', chen_question, false);
    chen_saveState();

    chen_input.value = '';
    chen_autoResize();
    chen_sendBtn.disabled = true;
    chen_sendBtn.textContent = '思考中';

    const chen_loadingBubble = chen_appendMessage('assistant', 'AI 正在思考…', false);
    chen_loadingBubble.classList.add('chen_chat-loading');

    fetch(chen_sendUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chen_messages: chen_state.history,
        chen_summary: chen_state.summary
      })
    })
      .then(function (chen_res) {
        return chen_res.json();
      })
      .then(function (chen_result) {
        console.log('【AI 聊天】接口地址：' + chen_sendUrl);
        console.log('【AI 聊天】接口返回数据：', chen_result);

        chen_loadingBubble.parentNode.remove();

        if (chen_result.code === 0) {
          chen_appendMessage('assistant', chen_result.data.chen_reply, false);
          chen_state.history.push({ role: 'assistant', content: chen_result.data.chen_reply });
          chen_saveState();
          return chen_compressHistory();
        }

        // 失败时回滚本次提问，避免影响后续上下文
        chen_state.history.pop();
        chen_saveState();
        chen_appendMessage('assistant', '请求失败：' + chen_result.msg, true);
        console.error('【AI 聊天】接口返回异常：', chen_result.msg);
        return false;
      })
      .catch(function (chenErr) {
        if (chen_loadingBubble.parentNode) {
          chen_loadingBubble.parentNode.remove();
        }
        chen_state.history.pop();
        chen_saveState();
        chen_appendMessage('assistant', '网络请求失败：' + chenErr.message, true);
        console.error('【AI 聊天】请求失败：', chenErr);
      })
      .finally(function () {
        chen_sendBtn.disabled = false;
        chen_sendBtn.textContent = '发送';
        chen_input.focus();
      });
  }

  chen_form.addEventListener('submit', function (chen_event) {
    chen_event.preventDefault();
    chen_sendMessage(chen_input.value);
  });

  chen_input.addEventListener('keydown', function (chen_event) {
    if (chen_event.key === 'Enter' && !chen_event.shiftKey) {
      chen_event.preventDefault();
      chen_sendMessage(chen_input.value);
    }
  });

  chen_input.addEventListener('input', chen_autoResize);

  chen_quick.addEventListener('click', function (chen_event) {
    if (chen_event.target.classList.contains('chen_chat-chip')) {
      chen_sendMessage(chen_event.target.textContent);
    }
  });

  // 清空对话（同时清除本地记录与摘要）
  chen_clearBtn.addEventListener('click', function () {
    chen_state = { history: [], summary: '' };
    localStorage.removeItem(chen_storageKey);
    chen_renderHistory();
    console.log('【AI 聊天】已清空对话历史与本地记录');
  });

  chen_loadState();
  chen_renderHistory();
})();
