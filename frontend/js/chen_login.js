// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
// 功能：用户登录页面逻辑（可选 SHA-256 加密传输）

(function () {
  const chenLoginUrl = '/api/user/login';

  const chenForm = document.getElementById('chen_login_form');
  const chenUsername = document.getElementById('chen_login_username');
  const chenPassword = document.getElementById('chen_login_password');
  const chenEncrypt = document.getElementById('chen_login_encrypt');
  const chenSubmit = document.getElementById('chen_login_submit');
  const chenMsg = document.getElementById('chen_login_msg');

  function chen_setMsg(chen_text, chen_type) {
    chenMsg.textContent = chen_text;
    chenMsg.className = 'chen_auth_msg chen_auth_msg-show' +
      (chen_type === 'success' ? ' chen_auth_msg-success' : '') +
      (chen_type === 'error' ? ' chen_auth_msg-error' : '');
  }

  // 浏览器端计算 SHA-256 摘要
  async function chen_sha256(chen_text) {
    const chenData = new TextEncoder().encode(chen_text);
    const chenBuffer = await crypto.subtle.digest('SHA-256', chenData);
    return Array.from(new Uint8Array(chenBuffer))
      .map(function (chenByte) {
        return chenByte.toString(16).padStart(2, '0');
      })
      .join('');
  }

  chenForm.addEventListener('submit', async function (chen_event) {
    chen_event.preventDefault();

    const chenName = chenUsername.value.trim();
    const chenRawPassword = chenPassword.value;

    if (!chenName || !chenRawPassword) {
      chen_setMsg('请输入账号和密码', 'error');
      return;
    }

    chenSubmit.disabled = true;
    chenSubmit.textContent = '登录中…';

    try {
      const chenIsEncrypted = chenEncrypt.checked;
      const chenPayload = {
        chen_username: chenName,
        chen_password: chenIsEncrypted ? await chen_sha256(chenRawPassword) : chenRawPassword,
        chen_encrypted: chenIsEncrypted
      };

      console.log('【用户登录】请求数据：', {
        chen_username: chenName,
        chen_encrypted: chenIsEncrypted,
        chen_password: chenIsEncrypted ? '（SHA-256 摘要）' : '（明文）'
      });

      const chenRes = await fetch(chenLoginUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(chenPayload)
      });
      const chenResult = await chenRes.json();
      console.log('【用户登录】接口返回：', chenResult);

      if (chenResult.code !== 0) {
        chen_setMsg('登录失败：' + chenResult.msg, 'error');
        return;
      }

      localStorage.setItem('chen_last_username', chenResult.data.chen_username);
      localStorage.setItem('chen_login_user', JSON.stringify({
        chen_username: chenResult.data.chen_username,
        chen_role: chenResult.data.chen_role,
        chen_encrypted: chenResult.data.chen_encrypted,
        chen_time: new Date().toLocaleString()
      }));

      chen_setMsg('登录成功，欢迎你，' + chenResult.data.chen_username +
        '（密码' + (chenResult.data.chen_encrypted ? '已加密' : '未加密') + '传输），正在进入系统…', 'success');
      chenPassword.value = '';

      // 登录后回到被拦截的页面（仅允许站内 html 页面）
      const chenRedirect = new URLSearchParams(window.location.search).get('chen_redirect');
      const chenTarget = chenRedirect && /^[A-Za-z0-9_.-]+\.html$/.test(chenRedirect)
        ? chenRedirect
        : 'index.html';
      setTimeout(function () {
        window.location.href = chenTarget;
      }, 800);
    } catch (chenErr) {
      chen_setMsg('请求失败：' + chenErr.message, 'error');
      console.error('【用户登录】请求失败：', chenErr);
    } finally {
      chenSubmit.disabled = false;
      chenSubmit.textContent = '登 录';
    }
  });

  // 自动填入刚注册 / 上次登录的账号
  const chenQuery = new URLSearchParams(window.location.search);
  const chenLastUser = chenQuery.get('chen_username') || localStorage.getItem('chen_last_username');
  if (chenLastUser) {
    chenUsername.value = chenLastUser;
    chen_setMsg('已为你填入账号「' + chenLastUser + '」，请输入密码登录', 'success');
  }
})();
