// 姓名：陈依然 | 学号：24001010703 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 功能：后台访问守卫——未登录跳转登录页，已登录但非管理员账号拦截并提示无权限

(function () {
  const chenUserKey = 'chen_login_user';
  const chenTokenKey = 'chen_admin_token';

  let chenUser = null;
  try {
    chenUser = JSON.parse(localStorage.getItem(chenUserKey) || 'null');
  } catch (chenErr) {
    chenUser = null;
  }

  const chenToken = sessionStorage.getItem(chenTokenKey) || '';
  const chenRole = chenUser && chenUser.chen_role ? chenUser.chen_role : '';

  // 管理员令牌（由 /api/admin/login 下发，只有管理员能拿到）或 admin 角色均可进入
  if (chenToken || chenRole === 'admin') {
    console.log('【后台守卫】允许进入：' + (chenRole || '管理员令牌有效'));
    return;
  }

  // 完全未登录：走登录页，登录成功后回到后台
  if (!chenUser || !chenUser.chen_username) {
    console.warn('【后台守卫】未登录，跳转登录页');
    window.location.replace('login.html?chen_redirect=' + encodeURIComponent('admin.html'));
    return;
  }

  // 已登录但非管理员：拦截，不渲染任何后台内容
  window.chenAdminBlocked = true;
  console.warn('【后台守卫】账号 ' + chenUser.chen_username + ' 不是管理员，已拦截后台访问');

  function chen_renderDenied() {
    const chenLoginCard = document.getElementById('chen_admin_login_card');
    const chenPanel = document.getElementById('chen_admin_panel');
    if (chenLoginCard) {
      chenLoginCard.hidden = true;
    }
    if (chenPanel) {
      chenPanel.hidden = true;
    }

    const chenMask = document.createElement('div');
    chenMask.className = 'chen_admin_denied';

    const chenBox = document.createElement('div');
    chenBox.className = 'chen_admin_denied-box';

    const chenIcon = document.createElement('div');
    chenIcon.className = 'chen_admin_denied-icon';
    chenIcon.textContent = '403';
    chenBox.appendChild(chenIcon);

    const chenTitle = document.createElement('h1');
    chenTitle.className = 'chen_admin_denied-title';
    chenTitle.textContent = '无权限访问后台';
    chenBox.appendChild(chenTitle);

    const chenDesc = document.createElement('p');
    chenDesc.className = 'chen_admin_denied-desc';
    chenDesc.textContent = '当前账号「' + chenUser.chen_username +
      '」是普通账号，后台管理（账号、图文、天气预报与统计看板）仅对管理员开放。';
    chenBox.appendChild(chenDesc);

    const chenActions = document.createElement('div');
    chenActions.className = 'chen_admin_denied-actions';

    const chenHome = document.createElement('a');
    chenHome.className = 'chen_admin_denied-btn';
    chenHome.href = 'index.html';
    chenHome.textContent = '返回首页';
    chenActions.appendChild(chenHome);

    const chenSwitch = document.createElement('button');
    chenSwitch.type = 'button';
    chenSwitch.className = 'chen_admin_denied-btn chen_admin_denied-btn-primary';
    chenSwitch.textContent = '切换管理员账号';
    chenSwitch.addEventListener('click', function () {
      localStorage.removeItem(chenUserKey);
      sessionStorage.removeItem(chenTokenKey);
      window.location.href = 'login.html?chen_redirect=' + encodeURIComponent('admin.html');
    });
    chenActions.appendChild(chenSwitch);

    chenBox.appendChild(chenActions);
    chenMask.appendChild(chenBox);
    document.body.appendChild(chenMask);
  }

  if (document.body) {
    chen_renderDenied();
  } else {
    document.addEventListener('DOMContentLoaded', chen_renderDenied);
  }
})();
