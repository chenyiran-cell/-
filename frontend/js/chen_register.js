// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
// 功能：用户注册页面逻辑（账号写入数据库，长期可用）

(function () {
  const chenRegisterUrl = '/api/user/register';

  const chenForm = document.getElementById('chen_register_form');
  const chenUsername = document.getElementById('chen_register_username');
  const chenPassword = document.getElementById('chen_register_password');
  const chenConfirm = document.getElementById('chen_register_confirm');
  const chenSubmit = document.getElementById('chen_register_submit');
  const chenMsg = document.getElementById('chen_register_msg');

  function chen_setMsg(chen_text, chen_type) {
    chenMsg.textContent = chen_text;
    chenMsg.className = 'chen_auth_msg chen_auth_msg-show' +
      (chen_type === 'success' ? ' chen_auth_msg-success' : '') +
      (chen_type === 'error' ? ' chen_auth_msg-error' : '');
  }

  chenForm.addEventListener('submit', async function (chen_event) {
    chen_event.preventDefault();

    const chenName = chenUsername.value.trim();
    const chenPwd = chenPassword.value;
    const chenPwd2 = chenConfirm.value;

    if (!/^[A-Za-z0-9_]{3,20}$/.test(chenName)) {
      chen_setMsg('账号需为 3-20 位字母、数字或下划线', 'error');
      return;
    }
    if (chenPwd.length < 6) {
      chen_setMsg('密码长度不能少于 6 位', 'error');
      return;
    }
    if (chenPwd !== chenPwd2) {
      chen_setMsg('两次输入的密码不一致', 'error');
      return;
    }

    chenSubmit.disabled = true;
    chenSubmit.textContent = '注册中…';

    try {
      const chenPayload = {
        chen_username: chenName,
        chen_password: chenPwd,
        chen_confirm: chenPwd2
      };
      console.log('【用户注册】请求数据：', {
        chen_username: chenName,
        chen_password: '（已隐藏）',
        chen_confirm: '（已隐藏）'
      });

      const chenRes = await fetch(chenRegisterUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(chenPayload)
      });
      const chenResult = await chenRes.json();
      console.log('【用户注册】接口返回：', chenResult);

      if (chenResult.code !== 0) {
        chen_setMsg('注册失败：' + chenResult.msg, 'error');
        return;
      }

      // 记住新账号，方便下次登录
      localStorage.setItem('chen_last_username', chenResult.data.chen_username);

      chen_setMsg('注册成功！账号 ' + chenResult.data.chen_username + ' 已保存到数据库，正在跳转登录页…', 'success');
      chenForm.reset();

      setTimeout(function () {
        window.location.href = 'login.html?chen_username=' +
          encodeURIComponent(chenResult.data.chen_username);
      }, 1200);
    } catch (chenErr) {
      chen_setMsg('请求失败：' + chenErr.message, 'error');
      console.error('【用户注册】请求失败：', chenErr);
    } finally {
      chenSubmit.disabled = false;
      chenSubmit.textContent = '注 册';
    }
  });
})();
