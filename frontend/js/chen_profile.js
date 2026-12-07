// 姓名：陈依然 | 学号：24001010703 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 功能：个人中心逻辑——读取账号资料、查看我的点赞、修改密码与退出登录

(function () {
  const chenUserInfoApi = '/api/user/info';
  const chenLikedApi = '/api/article/liked';
  const chenPasswordApi = '/api/user/password';
  const chenUserKey = 'chen_login_user';

  let chenUser = null;
  try {
    chenUser = JSON.parse(localStorage.getItem(chenUserKey) || 'null');
  } catch (chenErr) {
    chenUser = null;
  }

  if (!chenUser || !chenUser.chen_username) {
    console.warn('【个人中心】未登录，页面由登录守卫接管');
    return;
  }

  const chenUsername = chenUser.chen_username;
  const chenNameBox = document.getElementById('chen_profile_name');
  const chenSubBox = document.getElementById('chen_profile_sub');
  const chenAvatar = document.getElementById('chen_profile_avatar');
  const chenInfoList = document.getElementById('chen_profile_info');
  const chenLikeTip = document.getElementById('chen_profile_like_tip');
  const chenLikeList = document.getElementById('chen_profile_likes');
  const chenPwdForm = document.getElementById('chen_profile_pwd_form');
  const chenPwdOld = document.getElementById('chen_profile_old');
  const chenPwdNew = document.getElementById('chen_profile_new');
  const chenPwdConfirm = document.getElementById('chen_profile_confirm');
  const chenPwdSubmit = document.getElementById('chen_profile_pwd_submit');
  const chenPwdMsg = document.getElementById('chen_profile_pwd_msg');
  const chenLogout = document.getElementById('chen_profile_logout');

  function chen_escape(chenText) {
    return String(chenText == null ? '' : chenText)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function chen_formatTime(chenValue) {
    if (!chenValue) {
      return '--';
    }
    const chenDate = new Date(chenValue);
    return isNaN(chenDate.getTime()) ? String(chenValue) : chenDate.toLocaleString('zh-CN', { hour12: false });
  }

  // 登录时若勾选了加密，则原密码需要先做 SHA-256
  async function chen_sha256(chenText) {
    const chenData = new TextEncoder().encode(chenText);
    const chenBuffer = await crypto.subtle.digest('SHA-256', chenData);
    return Array.from(new Uint8Array(chenBuffer))
      .map(function (chenByte) {
        return chenByte.toString(16).padStart(2, '0');
      })
      .join('');
  }

  // 账号资料
  async function chen_loadInfo() {
    chenNameBox.textContent = chenUsername;
    chenAvatar.textContent = chenUsername.slice(0, 1).toUpperCase();

    try {
      const chenRes = await fetch(chenUserInfoApi + '?chen_username=' + encodeURIComponent(chenUsername));
      const chenResult = await chenRes.json();
      console.log('【个人中心】账号资料返回：', chenResult);

      if (chenResult.code !== 0) {
        chenInfoList.innerHTML = '<li><span>提示</span><b>' + chen_escape(chenResult.msg) + '</b></li>';
        return;
      }

      const chenData = chenResult.data;
      chenSubBox.textContent = '账号编号 ' + chenData.chen_id + ' · ' +
        (chenData.chen_role === 'admin' ? '管理员' : '普通用户') + ' · ' +
        (chenData.chen_status === 'active' ? '状态正常' : '已停用');

      chenInfoList.innerHTML =
        '<li><span>账号</span><b>' + chen_escape(chenData.chen_username) + '</b></li>' +
        '<li><span>编号</span><b>' + chenData.chen_id + '</b></li>' +
        '<li><span>角色</span><b>' + (chenData.chen_role === 'admin' ? '管理员' : '普通用户') + '</b></li>' +
        '<li><span>状态</span><b>' + (chenData.chen_status === 'active' ? '正常' : '停用') + '</b></li>' +
        '<li><span>注册时间</span><b>' + chen_formatTime(chenData.chen_created_time) + '</b></li>' +
        '<li><span>本次登录</span><b>' + chen_escape(chenUser.chen_time || '--') + '</b></li>';
    } catch (chenErr) {
      console.error('【个人中心】账号资料加载失败：', chenErr);
      chenInfoList.innerHTML = '<li><span>提示</span><b>账号资料加载失败</b></li>';
    }
  }

  // 我的点赞
  async function chen_loadLikes() {
    try {
      const chenRes = await fetch(chenLikedApi + '?chen_username=' + encodeURIComponent(chenUsername));
      const chenResult = await chenRes.json();
      console.log('【个人中心】点赞记录返回：', chenResult);

      if (chenResult.code !== 0) {
        chenLikeTip.textContent = chenResult.msg;
        chenLikeList.innerHTML = '<li class="chen_profile-empty">点赞记录加载失败</li>';
        return;
      }

      const chenList = chenResult.data || [];
      chenLikeTip.textContent = '共 ' + chenList.length + ' 条点赞记录，点击标题可查看详情';

      if (chenList.length === 0) {
        chenLikeList.innerHTML = '<li class="chen_profile-empty">还没有点赞记录，去图文列表看看吧</li>';
        return;
      }

      chenLikeList.innerHTML = chenList.map(function (chenItem) {
        return '<li>' +
          '<img src="images/' + chen_escape(chenItem.chen_image) + '" alt="' + chen_escape(chenItem.chen_title) + '">' +
          '<div class="chen_profile-like-body">' +
          '<a class="chen_profile-like-title" href="article-detail.html?chen_id=' + chenItem.chen_id + '">' +
          chen_escape(chenItem.chen_title) + '</a>' +
          '<span class="chen_profile-like-meta">作者 ' + chen_escape(chenItem.chen_author) +
          ' · 点赞于 ' + chen_formatTime(chenItem.chen_like_time) + '</span>' +
          '</div>' +
          '</li>';
      }).join('');
    } catch (chenErr) {
      console.error('【个人中心】点赞记录加载失败：', chenErr);
      chenLikeList.innerHTML = '<li class="chen_profile-empty">点赞记录加载失败</li>';
    }
  }

  // 修改密码
  chenPwdForm.addEventListener('submit', async function (chenEvent) {
    chenEvent.preventDefault();

    const chenOldValue = chenPwdOld.value;
    const chenNewValue = chenPwdNew.value;
    const chenConfirmValue = chenPwdConfirm.value;

    chenPwdMsg.className = 'chen_profile-msg';
    if (!chenOldValue || !chenNewValue) {
      chenPwdMsg.textContent = '请填写原密码和新密码';
      chenPwdMsg.classList.add('chen_profile-msg-error');
      return;
    }
    if (chenNewValue.length < 6) {
      chenPwdMsg.textContent = '新密码长度不能少于 6 位';
      chenPwdMsg.classList.add('chen_profile-msg-error');
      return;
    }
    if (chenNewValue !== chenConfirmValue) {
      chenPwdMsg.textContent = '两次输入的新密码不一致';
      chenPwdMsg.classList.add('chen_profile-msg-error');
      return;
    }

    chenPwdSubmit.disabled = true;
    chenPwdSubmit.textContent = '保存中…';

    try {
      const chenEncrypted = !!chenUser.chen_encrypted;
      const chenPayload = {
        chen_username: chenUsername,
        chen_old_password: chenEncrypted ? await chen_sha256(chenOldValue) : chenOldValue,
        chen_new_password: chenNewValue,
        chen_encrypted: chenEncrypted
      };

      const chenRes = await fetch(chenPasswordApi, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(chenPayload)
      });
      const chenResult = await chenRes.json();
      console.log('【个人中心】修改密码返回：', chenResult);

      if (chenResult.code !== 0) {
        chenPwdMsg.textContent = '修改失败：' + chenResult.msg;
        chenPwdMsg.classList.add('chen_profile-msg-error');
        return;
      }

      chenPwdMsg.textContent = '密码已修改，下次登录请使用新密码';
      chenPwdMsg.classList.add('chen_profile-msg-success');
      chenPwdForm.reset();
    } catch (chenErr) {
      console.error('【个人中心】修改密码失败：', chenErr);
      chenPwdMsg.textContent = '修改失败：' + chenErr.message;
      chenPwdMsg.classList.add('chen_profile-msg-error');
    } finally {
      chenPwdSubmit.disabled = false;
      chenPwdSubmit.textContent = '保存新密码';
    }
  });

  chenLogout.addEventListener('click', function () {
    localStorage.removeItem(chenUserKey);
    window.location.href = 'login.html';
  });

  chen_loadInfo();
  chen_loadLikes();
})();
