// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
// 功能：登录守卫——未登录时跳转登录页，已登录时在右上角显示当前账号与退出按钮

(function () {
  const chenUserKey = 'chen_login_user';
  const chenPage = window.location.pathname.split('/').pop() || 'index.html';

  let chenUser = null;
  try {
    chenUser = JSON.parse(localStorage.getItem(chenUserKey) || 'null');
  } catch (chenErr) {
    chenUser = null;
  }

  if (!chenUser || !chenUser.chen_username) {
    console.warn('【登录守卫】未检测到登录状态，跳转登录页');
    window.location.replace('login.html?chen_redirect=' + encodeURIComponent(chenPage));
    return;
  }

  console.log('【登录守卫】当前登录用户：', chenUser.chen_username, '（' + (chenUser.chen_encrypted ? '加密' : '未加密') + '登录）');

  function chen_renderBar() {
    const chenBar = document.createElement('div');
    chenBar.className = 'chen_auth_bar';

    const chenName = document.createElement('span');
    chenName.className = 'chen_auth_bar-user';
    chenName.textContent = '已登录：' + chenUser.chen_username;
    chenBar.appendChild(chenName);

    const chenLogout = document.createElement('button');
    chenLogout.type = 'button';
    chenLogout.className = 'chen_auth_bar-btn';
    chenLogout.textContent = '退出登录';
    chenLogout.addEventListener('click', function () {
      localStorage.removeItem(chenUserKey);
      window.location.href = 'login.html';
    });
    chenBar.appendChild(chenLogout);

    document.body.appendChild(chenBar);
  }

  if (document.body) {
    chen_renderBar();
  } else {
    document.addEventListener('DOMContentLoaded', chen_renderBar);
  }
})();
