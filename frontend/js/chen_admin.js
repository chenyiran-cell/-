// 姓名：陈依然 | 学号：24001010703 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 功能：管理员后台逻辑（登录、仪表盘统计、三实体增删改查、账号管理）

(function () {
  // 非管理员账号由 chen_admin_guard.js 拦截，这里不再初始化任何后台逻辑
  if (window.chenAdminBlocked) {
    console.warn('【管理员】非管理员账号，后台逻辑未初始化');
    return;
  }

  const chenAdminLoginUrl = '/api/admin/login';
  const chenAdminUsersUrl = '/api/admin/users';
  const chenAdminStatsUrl = '/api/admin/stats';
  const chenTokenKey = 'chen_admin_token';

  const chenLoginCard = document.getElementById('chen_admin_login_card');
  const chenPanel = document.getElementById('chen_admin_panel');
  const chenLoginForm = document.getElementById('chen_admin_login_form');
  const chenLoginName = document.getElementById('chen_admin_username');
  const chenLoginPwd = document.getElementById('chen_admin_password');
  const chenLoginSubmit = document.getElementById('chen_admin_login_submit');
  const chenLoginMsg = document.getElementById('chen_admin_login_msg');

  const chenRefreshBtn = document.getElementById('chen_admin_refresh');
  const chenLogoutBtn = document.getElementById('chen_admin_logout');
  const chenStat = document.getElementById('chen_admin_stat');
  const chenTbody = document.getElementById('chen_admin_tbody');
  const chenPanelMsg = document.getElementById('chen_admin_msg');

  const chenSearchInput = document.getElementById('chen_admin_search');
  const chenSearchBtn = document.getElementById('chen_admin_search_btn');
  const chenSearchReset = document.getElementById('chen_admin_search_reset');
  const chenPrevBtn = document.getElementById('chen_admin_prev');
  const chenNextBtn = document.getElementById('chen_admin_next');
  const chenPageInfo = document.getElementById('chen_admin_pageinfo');

  const chenModal = document.getElementById('chen_admin_modal');
  const chenModalText = document.getElementById('chen_admin_modal_text');
  const chenModalCancel = document.getElementById('chen_admin_modal_cancel');
  const chenModalOk = document.getElementById('chen_admin_modal_ok');

  // 左侧导航与视图
  const chenNavItems = Array.prototype.slice.call(document.querySelectorAll('.chen_admin_nav-item'));
  const chenViewTitle = document.getElementById('chen_admin_view_title');
  const chenViewSub = document.getElementById('chen_admin_view_sub');
  const chenViews = {
    dashboard: document.getElementById('chen_admin_view_dashboard'),
    articles: document.getElementById('chen_admin_view_articles'),
    forecast: document.getElementById('chen_admin_view_forecast'),
    users: document.getElementById('chen_admin_view_users'),
    system: document.getElementById('chen_admin_view_system')
  };

  // 仪表盘统计字段
  const chenStatUser = document.getElementById('chen_stat_user');
  const chenStatUserNote = document.getElementById('chen_stat_user_note');
  const chenStatArticle = document.getElementById('chen_stat_article');
  const chenStatArticleNote = document.getElementById('chen_stat_article_note');
  const chenStatLike = document.getElementById('chen_stat_like');
  const chenStatFile = document.getElementById('chen_stat_file');
  const chenStatFileNote = document.getElementById('chen_stat_file_note');
  const chenStatWeather = document.getElementById('chen_stat_weather');
  const chenStatTime = document.getElementById('chen_stat_time');

  // 视图标题与副标题
  const CHEN_VIEW_META = {
    dashboard: { chen_title: '仪表盘', chen_sub: '项目运行概览、图表与关键数据', chen_refresh: '刷新数据' },
    articles: { chen_title: '图文管理', chen_sub: '图文的搜索、分页、新增、编辑与删除（对应前台图文列表与详情页）', chen_refresh: '刷新列表' },
    forecast: { chen_title: '天气预报', chen_sub: '天气预报的搜索、分页、新增、编辑与删除（对应前台天气主页）', chen_refresh: '刷新列表' },
    users: { chen_title: '账号管理', chen_sub: '查看全部账号，新增、修改或注销账号（管理员账号不可注销）', chen_refresh: '刷新列表' },
    system: { chen_title: '系统信息', chen_sub: '项目技术栈、管理规则与主要数据表', chen_refresh: '刷新数据' }
  };

  let chenCurrentView = 'dashboard';

  // 列表状态：关键字、当前页、总页数、本页条数、待注销账号
  let chenKeyword = '';
  let chenPage = 1;
  let chenTotalPage = 1;
  let chenPageSize = 10;
  let chenPageCount = 0;
  let chenPendingDelete = null;

  function chen_setLoginMsg(chen_text, chen_type) {
    chenLoginMsg.textContent = chen_text;
    chenLoginMsg.className = 'chen_auth_msg chen_auth_msg-show' +
      (chen_type === 'success' ? ' chen_auth_msg-success' : '') +
      (chen_type === 'error' ? ' chen_auth_msg-error' : '');
  }

  function chen_setPanelMsg(chen_text, chen_type) {
    chenPanelMsg.textContent = chen_text;
    chenPanelMsg.className = 'chen_auth_msg chen_auth_msg-show' +
      (chen_type === 'success' ? ' chen_auth_msg-success' : '') +
      (chen_type === 'error' ? ' chen_auth_msg-error' : '');
  }

  function chen_getToken() {
    return sessionStorage.getItem(chenTokenKey) || '';
  }

  // 带管理员令牌请求（8 秒超时，避免界面一直转圈）
  const CHEN_REQUEST_TIMEOUT = 8000;

  async function chen_adminFetch(chenUrl, chenOptions) {
    const chenOptionsFinal = chenOptions || {};
    chenOptionsFinal.headers = Object.assign(
      { 'Content-Type': 'application/json', 'x-chen-token': chen_getToken() },
      chenOptionsFinal.headers || {}
    );

    const chenController = new AbortController();
    const chenTimer = setTimeout(function () {
      chenController.abort();
    }, CHEN_REQUEST_TIMEOUT);
    chenOptionsFinal.signal = chenController.signal;

    let chenRes = null;
    try {
      chenRes = await fetch(chenUrl, chenOptionsFinal);
    } finally {
      clearTimeout(chenTimer);
    }

    const chenResult = await chenRes.json();
    console.log('【管理员】请求 ' + chenUrl + ' 返回：', chenResult);

    if (chenResult.code === 401) {
      sessionStorage.removeItem(chenTokenKey);
      chen_showLogin();
      chen_setLoginMsg('管理员登录已失效，请重新登录', 'error');
      const chenPwdInput = document.getElementById('chen_admin_password');
      if (chenPwdInput) {
        chenPwdInput.focus();
      }
      throw new Error(chenResult.msg);
    }
    return chenResult;
  }

  // 列表加载失败时把表格里的“加载中”行换成错误行 + 重试按钮
  function chen_renderListError(chenTbody, chenText, chenColspan, chenRetry) {
    if (!chenTbody) {
      return;
    }
    chenTbody.innerHTML = '';
    const chenRow = document.createElement('tr');
    const chenCell = document.createElement('td');
    chenCell.colSpan = chenColspan;
    chenCell.className = 'chen_auth_empty';
    chenCell.textContent = chenText + '　';
    if (typeof chenRetry === 'function') {
      const chenRetryBtn = document.createElement('button');
      chenRetryBtn.type = 'button';
      chenRetryBtn.className = 'chen_auth_link-btn';
      chenRetryBtn.textContent = '重试';
      chenRetryBtn.addEventListener('click', function () {
        chenCell.textContent = '加载中…';
        chenRetry();
      });
      chenCell.appendChild(chenRetryBtn);
    }
    chenRow.appendChild(chenCell);
    chenTbody.appendChild(chenRow);
  }

  function chen_showLogin() {
    chenPanel.hidden = true;
    chenLoginCard.hidden = false;
  }

  function chen_showPanel() {
    chenLoginCard.hidden = true;
    chenPanel.hidden = false;
  }

  // 时间格式化
  function chen_formatTime(chenValue) {
    if (!chenValue) {
      return '--';
    }
    const chenDate = new Date(chenValue);
    if (isNaN(chenDate.getTime())) {
      return String(chenValue);
    }
    return chenDate.toLocaleString('zh-CN', { hour12: false });
  }

  // 切换左侧导航视图
  function chen_switchView(chenView) {
    const chenKey = CHEN_VIEW_META[chenView] ? chenView : 'dashboard';
    chenCurrentView = chenKey;

    Object.keys(chenViews).forEach(function (chenName) {
      if (chenViews[chenName]) {
        chenViews[chenName].hidden = chenName !== chenKey;
      }
    });
    chenNavItems.forEach(function (chenItem) {
      chenItem.classList.toggle('chen_admin_nav-active', chenItem.getAttribute('data-chen-view') === chenKey);
    });

    chenViewTitle.textContent = CHEN_VIEW_META[chenKey].chen_title;
    chenViewSub.textContent = CHEN_VIEW_META[chenKey].chen_sub;
    chenRefreshBtn.textContent = CHEN_VIEW_META[chenKey].chen_refresh;
    chenPanelMsg.className = 'chen_auth_msg';
    chenPanelMsg.textContent = '';

    console.log('【管理员】切换视图：' + chenKey);

    if (chenKey === 'dashboard') {
      chen_loadStats();
    } else if (chenKey === 'articles') {
      chen_loadArticleList();
    } else if (chenKey === 'forecast') {
      chen_loadForecastList();
    } else if (chenKey === 'users') {
      chen_loadUsers();
    }
  }

  // 加载仪表盘统计：并发请求、加载态、8 秒超时提示，避免卡片长时间停在“--”
  let chenStatsLoading = false;

  async function chen_loadStats(chenSilent) {
    if (chenStatsLoading) {
      return;
    }
    chenStatsLoading = true;

    if (!chenSilent) {
      chenStatTime.textContent = '正在刷新统计数据…';
      chenRefreshBtn.disabled = true;
      chenRefreshBtn.textContent = '刷新中…';
    }

    try {
      const chenResult = await chen_adminFetch(chenAdminStatsUrl, { method: 'GET' });
      if (chenResult.code !== 0) {
        console.error('【管理员】统计数据加载失败：' + chenResult.msg);
        chenStatTime.textContent = '统计失败：' + chenResult.msg;
        return;
      }

      const chenData = chenResult.data || {};
      chenStatUser.textContent = chenData.chen_user_total;
      chenStatUserNote.textContent = '正常 ' + chenData.chen_user_active +
        ' · 停用 ' + chenData.chen_user_disabled + ' · 管理员 ' + chenData.chen_user_admin;
      chenStatArticle.textContent = chenData.chen_article_total;
      chenStatArticleNote.textContent = 'AI 生成 ' + chenData.chen_article_ai + ' 篇';
      chenStatLike.textContent = chenData.chen_like_total;
      chenStatFile.textContent = chenData.chen_kb_file_total;
      chenStatFileNote.textContent = '文本片段 ' + chenData.chen_kb_chunk_total + ' 个';
      chenStatWeather.textContent = chenData.chen_weather_update_time
        ? '更新于 ' + chen_formatTime(chenData.chen_weather_update_time)
        : '暂无实时天气数据';
      chenStatTime.textContent = '统计时间：' + chen_formatTime(chenData.chen_server_time) +
        (typeof chenData.chen_query_ms === 'number' ? ' · 后端耗时 ' + chenData.chen_query_ms + ' ms' : '');
      chen_renderCharts(chenData);
    } catch (chenErr) {
      const chenTimeout = chenErr && chenErr.name === 'AbortError';
      console.error('【管理员】加载统计数据失败：', chenErr);
      chenStatTime.textContent = chenTimeout
        ? '请求超时（8 秒），请点“刷新数据”重试'
        : '统计失败：' + (chenErr && chenErr.message ? chenErr.message : '未知错误');
    } finally {
      chenStatsLoading = false;
      if (!chenSilent) {
        chenRefreshBtn.disabled = false;
        chenRefreshBtn.textContent = CHEN_VIEW_META[chenCurrentView].chen_refresh;
      }
    }
  }

  // 仪表盘图表：数据全部来自 /api/admin/stats 接口，不写死
  const chenChartRefs = {};

  function chen_initChart(chenDomId) {
    if (typeof echarts === 'undefined' || !document.getElementById(chenDomId)) {
      return null;
    }
    if (!chenChartRefs[chenDomId]) {
      chenChartRefs[chenDomId] = echarts.init(document.getElementById(chenDomId));
    }
    return chenChartRefs[chenDomId];
  }

  function chen_renderCharts(chenData) {
    const chenAxisColor = 'rgba(34, 50, 74, 0.78)';
    const chenSplitColor = 'rgba(34, 50, 74, 0.10)';

    // 账号状态分布（饼图）
    const chenStatusChart = chen_initChart('chen_chart_status');
    if (chenStatusChart) {
      chenStatusChart.setOption({
        tooltip: { trigger: 'item' },
        legend: { bottom: 0, textStyle: { color: chenAxisColor, fontSize: 12 } },
        series: [{
          type: 'pie',
          radius: ['42%', '68%'],
          center: ['50%', '44%'],
          itemStyle: { borderColor: 'rgba(12, 22, 38, 0.9)', borderWidth: 2 },
          label: { color: chenAxisColor, fontSize: 12 },
          data: (chenData.chen_user_status || []).map(function (chenItem) {
            return { name: chenItem.chen_name, value: chenItem.chen_value };
          })
        }]
      });
    }

    // 近 7 天新增图文（柱状图）
    const chenDailyChart = chen_initChart('chen_chart_daily');
    if (chenDailyChart) {
      const chenDaily = chenData.chen_article_daily || [];
      chenDailyChart.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 44, right: 18, top: 24, bottom: 30 },
        xAxis: {
          type: 'category',
          data: chenDaily.map(function (chenItem) { return chenItem.chen_date; }),
          axisLabel: { color: chenAxisColor, fontSize: 11 },
          axisLine: { lineStyle: { color: chenSplitColor } }
        },
        yAxis: {
          type: 'value',
          minInterval: 1,
          axisLabel: { color: chenAxisColor, fontSize: 11 },
          splitLine: { lineStyle: { color: chenSplitColor } }
        },
        series: [{
          type: 'bar',
          barWidth: '46%',
          itemStyle: {
            borderRadius: [6, 6, 0, 0],
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#5cb3e6' },
              { offset: 1, color: '#2b6cb0' }
            ])
          },
          data: chenDaily.map(function (chenItem) { return chenItem.chen_count; })
        }]
      });
    }

    // 图文点赞排行（横向柱状图）
    const chenTopChart = chen_initChart('chen_chart_top');
    if (chenTopChart) {
      const chenTop = (chenData.chen_top_articles || []).slice().reverse();
      chenTopChart.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 150, right: 40, top: 20, bottom: 24 },
        xAxis: {
          type: 'value',
          minInterval: 1,
          axisLabel: { color: chenAxisColor, fontSize: 11 },
          splitLine: { lineStyle: { color: chenSplitColor } }
        },
        yAxis: {
          type: 'category',
          data: chenTop.map(function (chenItem) { return chenItem.chen_title; }),
          axisLabel: { color: chenAxisColor, fontSize: 11, width: 130, overflow: 'truncate' },
          axisLine: { lineStyle: { color: chenSplitColor } }
        },
        series: [{
          type: 'bar',
          barWidth: '52%',
          label: { show: true, position: 'right', color: chenAxisColor, fontSize: 11 },
          itemStyle: {
            borderRadius: [0, 6, 6, 0],
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#38b38a' },
              { offset: 1, color: '#2f9e77' }
            ])
          },
          data: chenTop.map(function (chenItem) { return chenItem.chen_likes; })
        }]
      });
    }
  }

  // 渲染账号表格
  function chen_renderUsers(chenUsers) {
    chenTbody.innerHTML = '';
    chenPageCount = chenUsers ? chenUsers.length : 0;

    if (!chenUsers || chenUsers.length === 0) {
      const chenEmptyRow = document.createElement('tr');
      const chenEmptyCell = document.createElement('td');
      chenEmptyCell.colSpan = 7;
      chenEmptyCell.className = 'chen_auth_empty';
      chenEmptyCell.textContent = chenKeyword ? '没有匹配的账号，换个关键字试试' : '暂无账号数据';
      chenEmptyRow.appendChild(chenEmptyCell);
      chenTbody.appendChild(chenEmptyRow);
      return;
    }

    chenUsers.forEach(function (chenUser, chenIndex) {
      const chenIsAdmin = chenUser.chen_role === 'admin';
      const chenRow = document.createElement('tr');

      // 编号（按当前页顺序连续编号，不显示数据库主键）
      const chenIdCell = document.createElement('td');
      chenIdCell.textContent = (chenPage - 1) * chenPageSize + chenIndex + 1;
      chenRow.appendChild(chenIdCell);

      // 账号（可编辑）
      const chenNameCell = document.createElement('td');
      const chenNameInput = document.createElement('input');
      chenNameInput.className = 'chen_auth_cell-input';
      chenNameInput.type = 'text';
      chenNameInput.value = chenUser.chen_username;
      chenNameCell.appendChild(chenNameInput);
      chenRow.appendChild(chenNameCell);

      // 角色
      const chenRoleCell = document.createElement('td');
      const chenRoleBadge = document.createElement('span');
      chenRoleBadge.className = 'chen_auth_badge' + (chenIsAdmin ? ' chen_auth_badge-admin' : '');
      chenRoleBadge.textContent = chenIsAdmin ? '管理员' : '普通用户';
      chenRoleCell.appendChild(chenRoleBadge);
      chenRow.appendChild(chenRoleCell);

      // 状态（管理员账号固定为正常，不可修改）
      const chenStatusCell = document.createElement('td');
      const chenStatusSelect = document.createElement('select');
      chenStatusSelect.className = 'chen_auth_cell-input';
      [['active', '正常'], ['disabled', '已注销']].forEach(function (chenItem) {
        const chenOption = document.createElement('option');
        chenOption.value = chenItem[0];
        chenOption.textContent = chenItem[1];
        if (chenUser.chen_status === chenItem[0]) {
          chenOption.selected = true;
        }
        chenStatusSelect.appendChild(chenOption);
      });
      if (chenIsAdmin) {
        // 管理员状态锁定为正常，下拉置灰不可改
        chenStatusSelect.disabled = true;
        chenStatusSelect.value = 'active';
        chenStatusSelect.title = '管理员账号状态固定为正常';
      }
      chenStatusCell.appendChild(chenStatusSelect);
      chenRow.appendChild(chenStatusCell);

      // 注册时间
      const chenTimeCell = document.createElement('td');
      chenTimeCell.textContent = chenUser.chen_created_time
        ? new Date(chenUser.chen_created_time).toLocaleString()
        : '-';
      chenRow.appendChild(chenTimeCell);

      // 新密码（留空不改）
      const chenPwdCell = document.createElement('td');
      const chenPwdInput = document.createElement('input');
      chenPwdInput.className = 'chen_auth_cell-input';
      chenPwdInput.type = 'password';
      chenPwdInput.placeholder = '留空不改';
      chenPwdCell.appendChild(chenPwdInput);
      chenRow.appendChild(chenPwdCell);

      // 操作
      const chenActionCell = document.createElement('td');

      const chenSaveBtn = document.createElement('button');
      chenSaveBtn.type = 'button';
      chenSaveBtn.className = 'chen_auth_link-btn';
      chenSaveBtn.textContent = '保存修改';
      chenSaveBtn.addEventListener('click', function () {
        // 管理员状态固定正常，仅普通账号可调整状态
        var chenSaveStatus = chenIsAdmin ? 'active' : chenStatusSelect.value;
        chen_updateUser(chenUser.chen_id, chenNameInput.value.trim(), chenSaveStatus, chenPwdInput.value);
      });
      chenActionCell.appendChild(chenSaveBtn);

      const chenDeleteBtn = document.createElement('button');
      chenDeleteBtn.type = 'button';
      chenDeleteBtn.className = 'chen_auth_link-btn chen_auth_link-btn-danger';
      chenDeleteBtn.textContent = '注销';
      if (chenIsAdmin) {
        chenDeleteBtn.disabled = true;
        chenDeleteBtn.title = '管理员账号不允许注销';
      } else {
        chenDeleteBtn.addEventListener('click', function () {
          chen_openConfirm(chenUser.chen_id, chenUser.chen_username);
        });
      }
      chenActionCell.appendChild(chenDeleteBtn);

      chenRow.appendChild(chenActionCell);
      chenTbody.appendChild(chenRow);
    });
  }

  // 加载账号列表（关键字搜索 + 分页）
  async function chen_loadUsers() {
    chenStat.textContent = '账号列表加载中…';
    try {
      const chenParams = ['chen_page=' + chenPage];
      if (chenKeyword) {
        chenParams.unshift('chen_keyword=' + encodeURIComponent(chenKeyword));
      }
      const chenUrl = chenAdminUsersUrl + '?' + chenParams.join('&');
      const chenResult = await chen_adminFetch(chenUrl, { method: 'GET' });
      if (chenResult.code !== 0) {
        chenStat.textContent = '加载失败：' + chenResult.msg;
        chen_renderListError(chenTbody, '加载失败：' + chenResult.msg, 6, function () {
          chen_loadUsers();
        });
        return;
      }

      const chenData = chenResult.data || {};
      const chenUsers = chenData.chen_list || [];
      chenPage = chenData.chen_page || 1;
      chenTotalPage = chenData.chen_total_page || 1;
      chenPageSize = chenData.chen_page_size || 10;

      chenStat.textContent = '共 ' + (chenData.chen_total || 0) + ' 个账号' +
        (chenKeyword ? '（搜索“' + chenKeyword + '”）' : '') +
        '，第 ' + chenPage + ' / ' + chenTotalPage + ' 页';
      chen_renderUsers(chenUsers);
      chen_renderPager();
    } catch (chenErr) {
      console.warn('【管理员】加载账号列表失败：', chenErr);
      const chenTimeout = chenErr && chenErr.name === 'AbortError';
      const chenText = chenTimeout ? '请求超时（8 秒）' : (chenErr.message || '未知错误');
      chenStat.textContent = '加载失败：' + chenText;
      chen_renderListError(chenTbody, '加载失败：' + chenText, 6, function () {
        chen_loadUsers();
      });
    }
  }

  // 渲染分页按钮状态
  function chen_renderPager() {
    chenPageInfo.textContent = '第 ' + chenPage + ' / ' + chenTotalPage + ' 页';
    chenPrevBtn.disabled = chenPage <= 1;
    chenNextBtn.disabled = chenPage >= chenTotalPage;
  }

  // 注销确认弹窗
  function chen_openConfirm(chenId, chenUsername) {
    chenPendingDelete = { chenId: chenId, chenUsername: chenUsername };
    chenModalText.textContent = '确定要注销账号「' + chenUsername + '」吗？注销后该账号将无法登录。';
    chenModal.hidden = false;
    chenModalOk.focus();
  }

  function chen_closeConfirm() {
    chenModal.hidden = true;
    chenPendingDelete = null;
  }

  // 修改账号
  async function chen_updateUser(chenId, chenUsername, chenStatus, chenPassword) {
    if (!/^[A-Za-z0-9_]{3,20}$/.test(chenUsername)) {
      chen_setPanelMsg('账号需为 3-20 位字母、数字或下划线', 'error');
      return;
    }
    if (chenPassword && chenPassword.length < 6) {
      chen_setPanelMsg('新密码长度不能少于 6 位', 'error');
      return;
    }

    try {
      const chenBody = { chen_username: chenUsername, chen_status: chenStatus };
      if (chenPassword) {
        chenBody.chen_password = chenPassword;
      }
      const chenResult = await chen_adminFetch(chenAdminUsersUrl + '/' + chenId, {
        method: 'PUT',
        body: JSON.stringify(chenBody)
      });

      if (chenResult.code !== 0) {
        chen_setPanelMsg('修改失败：' + chenResult.msg, 'error');
        return;
      }
      chen_setPanelMsg('账号编号 ' + chenId + ' 已更新：' + chenResult.msg, 'success');
      chen_loadUsers();
    } catch (chenErr) {
      console.error('【管理员】修改账号失败：', chenErr);
    }
  }

  // 注销（删除）账号
  async function chen_deleteUser(chenId) {
    try {
      const chenResult = await chen_adminFetch(chenAdminUsersUrl + '/' + chenId, { method: 'DELETE' });
      if (chenResult.code !== 0) {
        chen_setPanelMsg('注销失败：' + chenResult.msg, 'error');
        return;
      }
      chen_setPanelMsg(chenResult.msg, 'success');
      // 当前页删空时自动回到上一页
      if (chenPageCount <= 1 && chenPage > 1) {
        chenPage -= 1;
      }
      chen_loadUsers();
    } catch (chenErr) {
      console.error('【管理员】注销账号失败：', chenErr);
    }
  }

  // 管理员登录
  chenLoginForm.addEventListener('submit', async function (chenEvent) {
    chenEvent.preventDefault();

    const chenName = chenLoginName.value.trim();
    const chenPwd = chenLoginPwd.value;

    if (!chenName || !chenPwd) {
      chen_setLoginMsg('请输入管理员账号和密码', 'error');
      return;
    }

    chenLoginSubmit.disabled = true;
    chenLoginSubmit.textContent = '登录中…';

    try {
      console.log('【管理员登录】请求数据：', { chen_username: chenName, chen_password: '（已隐藏）' });
      const chenRes = await fetch(chenAdminLoginUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chen_username: chenName, chen_password: chenPwd })
      });
      const chenResult = await chenRes.json();
      console.log('【管理员登录】接口返回：', chenResult);

      if (chenResult.code !== 0) {
        chen_setLoginMsg(chenResult.msg, 'error');
        return;
      }

      sessionStorage.setItem(chenTokenKey, chenResult.data.chen_token);
      chenLoginPwd.value = '';
      chen_showPanel();
      // 掉线后重新登录：回到掉线前所在的视图，没有记录则进仪表盘
      chen_switchView(chenCurrentView || 'dashboard');
    } catch (chenErr) {
      chen_setLoginMsg('请求失败：' + chenErr.message, 'error');
      console.error('【管理员登录】请求失败：', chenErr);
    } finally {
      chenLoginSubmit.disabled = false;
      chenLoginSubmit.textContent = '进入后台';
    }
  });

  // 左侧导航点击切换视图
  chenNavItems.forEach(function (chenItem) {
    chenItem.addEventListener('click', function () {
      chen_switchView(chenItem.getAttribute('data-chen-view'));
    });
  });

  // 仪表盘快捷入口
  Array.prototype.forEach.call(document.querySelectorAll('[data-chen-goto]'), function (chenBtn) {
    chenBtn.addEventListener('click', function () {
      chen_switchView(chenBtn.getAttribute('data-chen-goto'));
    });
  });

  // 刷新按钮：按当前视图刷新对应数据
  chenRefreshBtn.addEventListener('click', function () {
    if (chenCurrentView === 'users') {
      chen_loadUsers();
    } else if (chenCurrentView === 'articles') {
      chen_loadArticleList();
    } else if (chenCurrentView === 'forecast') {
      chen_loadForecastList();
    } else {
      chen_loadStats();
    }
  });

  // 搜索：输入账号的部分字符后点击搜索，模糊匹配相似账号
  chenSearchBtn.addEventListener('click', function () {
    chenKeyword = chenSearchInput.value.trim();
    chenPage = 1;
    chenPanelMsg.className = 'chen_auth_msg';
    chenPanelMsg.textContent = '';
    console.log('【管理员搜索】关键字：' + (chenKeyword || '空'));
    chen_loadUsers();
  });

  chenSearchInput.addEventListener('keydown', function (chenEvent) {
    if (chenEvent.key === 'Enter') {
      chenSearchBtn.click();
    }
  });

  chenSearchReset.addEventListener('click', function () {
    chenSearchInput.value = '';
    chenKeyword = '';
    chenPage = 1;
    chen_loadUsers();
  });

  // 分页
  chenPrevBtn.addEventListener('click', function () {
    if (chenPage > 1) {
      chenPage -= 1;
      chen_loadUsers();
    }
  });

  chenNextBtn.addEventListener('click', function () {
    if (chenPage < chenTotalPage) {
      chenPage += 1;
      chen_loadUsers();
    }
  });

  // 弹窗按钮
  chenModalCancel.addEventListener('click', chen_closeConfirm);

  chenModalOk.addEventListener('click', function () {
    const chenPending = chenPendingDelete;
    if (!chenPending) {
      return;
    }
    chen_closeConfirm();
    chen_deleteUser(chenPending.chenId);
  });

  // 点击遮罩或按 Esc 关闭弹窗
  chenModal.addEventListener('click', function (chenEvent) {
    if (chenEvent.target === chenModal) {
      chen_closeConfirm();
    }
  });

  document.addEventListener('keydown', function (chenEvent) {
    if (chenEvent.key === 'Escape' && !chenModal.hidden) {
      chen_closeConfirm();
    }
  });

  chenLogoutBtn.addEventListener('click', function () {
    chen_closeConfirm();
    sessionStorage.removeItem(chenTokenKey);
    chenPanelMsg.className = 'chen_auth_msg';
    chen_showLogin();
    chen_setLoginMsg('已退出管理员后台', 'success');
  });

  // ==================== 内容管理（图文 / 天气预报） ====================

  const CHEN_ENTITY_META = {
    articles: {
      chen_name: '图文',
      chen_url: '/api/admin/articles',
      chen_fields: [
        { chen_key: 'chen_title', chen_label: '标题（2-64 字）', chen_type: 'text' },
        { chen_key: 'chen_author', chen_label: '作者', chen_type: 'text' },
        { chen_key: 'chen_image', chen_label: '配图文件名', chen_type: 'text' },
        { chen_key: 'chen_publish_time', chen_label: '发布时间', chen_type: 'datetime' },
        { chen_key: 'chen_summary', chen_label: '摘要（2-255 字）', chen_type: 'textarea', chen_full: true },
        { chen_key: 'chen_content', chen_label: '详细内容（详情页正文）', chen_type: 'textarea', chen_full: true },
        { chen_key: 'chen_views', chen_label: '阅读量', chen_type: 'number' },
        { chen_key: 'chen_likes', chen_label: '点赞量', chen_type: 'number' },
        { chen_key: 'chen_sort', chen_label: '展示顺序', chen_type: 'number' }
      ]
    },
    forecast: {
      chen_name: '天气预报',
      chen_url: '/api/admin/forecast',
      chen_fields: [
        { chen_key: 'chen_city', chen_label: '城市', chen_type: 'text' },
        { chen_key: 'chen_day_label', chen_label: '日期标签（如 明天）', chen_type: 'text' },
        { chen_key: 'chen_cond', chen_label: '天气状况（如 晴）', chen_type: 'text' },
        { chen_key: 'chen_icon', chen_label: '配图文件名', chen_type: 'text' },
        { chen_key: 'chen_temp_low', chen_label: '最低温度', chen_type: 'number' },
        { chen_key: 'chen_temp_high', chen_label: '最高温度', chen_type: 'number' },
        { chen_key: 'chen_sort', chen_label: '展示顺序', chen_type: 'number' }
      ]
    }
  };

  const chenEntityState = {
    articles: { chen_keyword: '', chen_page: 1, chen_total_page: 1, chen_rows: 0, chen_page_size: 8 },
    forecast: { chen_keyword: '', chen_page: 1, chen_total_page: 1, chen_rows: 0, chen_page_size: 8 }
  };

  const chenEntityDom = {
    articles: {
      chenSearch: document.getElementById('chen_article_search'),
      chenSearchBtn: document.getElementById('chen_article_search_btn'),
      chenReset: document.getElementById('chen_article_search_reset'),
      chenAdd: document.getElementById('chen_article_add'),
      chenStat: document.getElementById('chen_article_stat'),
      chenTbody: document.getElementById('chen_article_tbody'),
      chenPrev: document.getElementById('chen_article_prev'),
      chenNext: document.getElementById('chen_article_next'),
      chenPageInfo: document.getElementById('chen_article_pageinfo')
    },
    forecast: {
      chenSearch: document.getElementById('chen_forecast_search'),
      chenSearchBtn: document.getElementById('chen_forecast_search_btn'),
      chenReset: document.getElementById('chen_forecast_search_reset'),
      chenAdd: document.getElementById('chen_forecast_add'),
      chenStat: document.getElementById('chen_forecast_stat'),
      chenTbody: document.getElementById('chen_forecast_tbody'),
      chenPrev: document.getElementById('chen_forecast_prev'),
      chenNext: document.getElementById('chen_forecast_next'),
      chenPageInfo: document.getElementById('chen_forecast_pageinfo')
    }
  };

  const chenContentModal = document.getElementById('chen_content_modal');
  const chenContentModalTitle = document.getElementById('chen_content_modal_title');
  const chenContentForm = document.getElementById('chen_content_form');
  const chenContentFields = document.getElementById('chen_content_fields');
  const chenContentMsg = document.getElementById('chen_content_msg');
  const chenContentCancel = document.getElementById('chen_content_cancel');
  const chenContentSave = document.getElementById('chen_content_save');

  let chenEditing = null; // { chenType, chenId }

  // 单元格文本
  function chen_cell(chenText, chen_class) {
    const chenTd = document.createElement('td');
    if (chen_class) {
      chenTd.className = chen_class;
    }
    chenTd.textContent = chenText == null ? '-' : String(chenText);
    return chenTd;
  }

  // 渲染单行数据（图文 / 预报共用），chenSeq 为按列表顺序的展示序号
  function chen_renderEntityRow(chenType, chenItem, chenSeq) {
    const chenRow = document.createElement('tr');
    chenRow.appendChild(chen_cell(chenSeq));

    if (chenType === 'articles') {
      chenRow.appendChild(chen_cell(chenItem.chen_title));
      chenRow.appendChild(chen_cell(chenItem.chen_author));
      chenRow.appendChild(chen_cell(chenItem.chen_image));
      chenRow.appendChild(chen_cell(chenItem.chen_views));
      chenRow.appendChild(chen_cell(chenItem.chen_likes));
      chenRow.appendChild(chen_cell(chen_formatTime(chenItem.chen_publish_time)));
    } else {
      chenRow.appendChild(chen_cell(chenItem.chen_city));
      chenRow.appendChild(chen_cell(chenItem.chen_day_label));
      chenRow.appendChild(chen_cell(chenItem.chen_cond));
      chenRow.appendChild(chen_cell(chenItem.chen_temp_low + '℃'));
      chenRow.appendChild(chen_cell(chenItem.chen_temp_high + '℃'));
      chenRow.appendChild(chen_cell(chenItem.chen_sort));
    }

    const chenActionCell = document.createElement('td');

    const chenEditBtn = document.createElement('button');
    chenEditBtn.type = 'button';
    chenEditBtn.className = 'chen_auth_link-btn';
    chenEditBtn.textContent = '编辑';
    chenEditBtn.addEventListener('click', function () {
      chen_openContentModal(chenType, chenItem);
    });
    chenActionCell.appendChild(chenEditBtn);

    const chenDeleteBtn = document.createElement('button');
    chenDeleteBtn.type = 'button';
    chenDeleteBtn.className = 'chen_auth_link-btn chen_auth_link-btn-danger';
    chenDeleteBtn.textContent = '删除';
    chenDeleteBtn.addEventListener('click', function () {
      // 拼接删除确认文案（实体名 + 标题/日期）
      var message = '确定删除' + CHEN_ENTITY_META[chenType].chen_name + '「' +
        (chenItem.chen_title || chenItem.chen_day_label) + '」吗？删除后不可恢复。';
      // 弹出自定义确认框，确认后才执行删除
      chen_confirm(message, { title: '删除确认', okText: '删除' }).then(function (ok) {
        if (ok) {
          chen_deleteEntity(chenType, chenItem.chen_id);
        }
      });
    });
    chenActionCell.appendChild(chenDeleteBtn);

    chenRow.appendChild(chenActionCell);
    return chenRow;
  }

  // 列表加载（搜索 + 分页）
  async function chen_loadEntity(chenType) {
    const chenMeta = CHEN_ENTITY_META[chenType];
    const chenDom = chenEntityDom[chenType];
    const chenState = chenEntityState[chenType];

    chenDom.chenStat.textContent = chenMeta.chen_name + '列表加载中…';

    try {
      const chenParams = ['chen_page=' + chenState.chen_page];
      if (chenState.chen_keyword) {
        chenParams.unshift('chen_keyword=' + encodeURIComponent(chenState.chen_keyword));
      }

      const chenResult = await chen_adminFetch(chenMeta.chen_url + '?' + chenParams.join('&'), { method: 'GET' });
      if (chenResult.code !== 0) {
        chenDom.chenStat.textContent = '加载失败：' + chenResult.msg;
        chen_renderListError(chenDom.chenTbody, '加载失败：' + chenResult.msg, 8, function () {
          chen_loadEntity(chenType);
        });
        return;
      }

      const chenData = chenResult.data || {};
      const chenList = chenData.chen_list || [];
      chenState.chen_page = chenData.chen_page || 1;
      chenState.chen_total_page = chenData.chen_total_page || 1;
      chenState.chen_rows = chenList.length;
      chenState.chen_page_size = chenData.chen_page_size || 8;

      chenDom.chenTbody.innerHTML = '';
      if (chenList.length === 0) {
        const chenEmptyRow = document.createElement('tr');
        const chenEmptyCell = document.createElement('td');
        chenEmptyCell.colSpan = 8;
        chenEmptyCell.className = 'chen_auth_empty';
        chenEmptyCell.textContent = chenState.chen_keyword ? '没有匹配的记录，换个关键字试试' : '暂无数据，点击“新增”添加一条';
        chenEmptyRow.appendChild(chenEmptyCell);
        chenDom.chenTbody.appendChild(chenEmptyRow);
      } else {
        chenList.forEach(function (chenItem, chenIndex) {
          // 编号按当前页顺序连续编号，不显示数据库主键
          var chenSeq = (chenState.chen_page - 1) * chenState.chen_page_size + chenIndex + 1;
          chenDom.chenTbody.appendChild(chen_renderEntityRow(chenType, chenItem, chenSeq));
        });
      }

      chenDom.chenStat.textContent = '共 ' + (chenData.chen_total || 0) + ' 条' +
        (chenState.chen_keyword ? '（搜索“' + chenState.chen_keyword + '”）' : '') +
        '，第 ' + chenState.chen_page + ' / ' + chenState.chen_total_page + ' 页';
      chenDom.chenPageInfo.textContent = '第 ' + chenState.chen_page + ' / ' + chenState.chen_total_page + ' 页';
      chenDom.chenPrev.disabled = chenState.chen_page <= 1;
      chenDom.chenNext.disabled = chenState.chen_page >= chenState.chen_total_page;
    } catch (chenErr) {
      console.warn('【后台' + chenMeta.chen_name + '】加载失败：', chenErr);
      const chenTimeout = chenErr && chenErr.name === 'AbortError';
      const chenText = chenTimeout ? '请求超时（8 秒）' : (chenErr.message || '未知错误');
      chenDom.chenStat.textContent = '加载失败：' + chenText;
      chen_renderListError(chenDom.chenTbody, '加载失败：' + chenText, 8, function () {
        chen_loadEntity(chenType);
      });
    }
  }

  function chen_loadArticleList() {
    chen_loadEntity('articles');
  }

  function chen_loadForecastList() {
    chen_loadEntity('forecast');
  }

  // 打开新增 / 编辑弹窗
  function chen_openContentModal(chenType, chenItem) {
    const chenMeta = CHEN_ENTITY_META[chenType];
    chenEditing = { chenType: chenType, chenId: chenItem ? chenItem.chen_id : null };

    chenContentModalTitle.textContent = (chenItem ? '编辑' : '新增') + chenMeta.chen_name;
    chenContentMsg.className = 'chen_content_msg';
    chenContentMsg.textContent = '';
    chenContentFields.innerHTML = '';

    chenMeta.chen_fields.forEach(function (chenField) {
      const chenWrap = document.createElement('div');
      chenWrap.className = 'chen_content_field' + (chenField.chen_full ? ' chen_content_field-full' : '');

      const chenLabel = document.createElement('label');
      chenLabel.className = 'chen_content_label';
      chenLabel.textContent = chenField.chen_label;
      chenLabel.setAttribute('for', 'chen_field_' + chenField.chen_key);
      chenWrap.appendChild(chenLabel);

      const chenInput = document.createElement(chenField.chen_type === 'textarea' ? 'textarea' : 'input');
      chenInput.id = 'chen_field_' + chenField.chen_key;
      chenInput.className = chenField.chen_type === 'textarea' ? 'chen_content_textarea' : 'chen_content_input';
      if (chenField.chen_type === 'number') {
        chenInput.type = 'number';
        chenInput.min = '0';
      } else if (chenField.chen_type === 'datetime') {
        chenInput.type = 'datetime-local';
      } else if (chenField.chen_type !== 'textarea') {
        chenInput.type = 'text';
      }

      if (chenItem && chenItem[chenField.chen_key] != null) {
        let chenValue = chenItem[chenField.chen_key];
        if (chenField.chen_type === 'datetime') {
          chenValue = String(chenValue).replace(' ', 'T').slice(0, 16);
        }
        chenInput.value = chenValue;
      }

      chenWrap.appendChild(chenInput);
      chenContentFields.appendChild(chenWrap);
    });

    chenContentModal.hidden = false;
    const chenFirstInput = chenContentFields.querySelector('input, textarea');
    if (chenFirstInput) {
      chenFirstInput.focus();
    }
  }

  function chen_closeContentModal() {
    chenContentModal.hidden = true;
    chenEditing = null;
  }

  // 提交新增 / 编辑
  chenContentForm.addEventListener('submit', async function (chenEvent) {
    chenEvent.preventDefault();
    if (!chenEditing) {
      return;
    }

    const chenType = chenEditing.chenType;
    const chenMeta = CHEN_ENTITY_META[chenType];
    const chenBody = {};

    chenMeta.chen_fields.forEach(function (chenField) {
      const chenInput = document.getElementById('chen_field_' + chenField.chen_key);
      let chenValue = chenInput ? chenInput.value.trim() : '';
      if (chenField.chen_type === 'number') {
        chenValue = chenValue === '' ? 0 : Number(chenValue);
      }
      if (chenField.chen_type === 'datetime' && chenValue) {
        chenValue = chenValue.replace('T', ' ') + ':00';
      }
      chenBody[chenField.chen_key] = chenValue;
    });

    chenContentSave.disabled = true;
    chenContentSave.textContent = '保存中…';

    try {
      const chenIsEdit = !!chenEditing.chenId;
      const chenUrl = chenMeta.chen_url + (chenIsEdit ? '/' + chenEditing.chenId : '');
      const chenResult = await chen_adminFetch(chenUrl, {
        method: chenIsEdit ? 'PUT' : 'POST',
        body: JSON.stringify(chenBody)
      });
      console.log('【后台内容】保存返回：', chenResult);

      if (chenResult.code !== 0) {
        chenContentMsg.className = 'chen_content_msg';
        chenContentMsg.textContent = '保存失败：' + chenResult.msg;
        return;
      }

      chenContentMsg.className = 'chen_content_msg chen_content_msg-success';
      chenContentMsg.textContent = chenResult.msg;
      chen_setPanelMsg(chenResult.msg, 'success');
      chen_closeContentModal();
      chen_loadEntity(chenType);
    } catch (chenErr) {
      console.error('【后台内容】保存失败：', chenErr);
      chenContentMsg.textContent = '保存失败：' + chenErr.message;
    } finally {
      chenContentSave.disabled = false;
      chenContentSave.textContent = '保存';
    }
  });

  chenContentCancel.addEventListener('click', chen_closeContentModal);

  chenContentModal.addEventListener('click', function (chenEvent) {
    if (chenEvent.target === chenContentModal) {
      chen_closeContentModal();
    }
  });

  // 删除
  async function chen_deleteEntity(chenType, chenId) {
    const chenMeta = CHEN_ENTITY_META[chenType];
    try {
      const chenResult = await chen_adminFetch(chenMeta.chen_url + '/' + chenId, { method: 'DELETE' });
      if (chenResult.code !== 0) {
        chen_setPanelMsg('删除失败：' + chenResult.msg, 'error');
        return;
      }
      chen_setPanelMsg(chenResult.msg, 'success');
      chen_loadEntity(chenType);
    } catch (chenErr) {
      console.error('【后台内容】删除失败：', chenErr);
    }
  }

  // 两个实体的搜索、分页、新增按钮事件
  Object.keys(chenEntityDom).forEach(function (chenType) {
    const chenDom = chenEntityDom[chenType];
    const chenState = chenEntityState[chenType];

    chenDom.chenSearchBtn.addEventListener('click', function () {
      chenState.chen_keyword = chenDom.chenSearch.value.trim();
      chenState.chen_page = 1;
      console.log('【后台' + CHEN_ENTITY_META[chenType].chen_name + '】搜索：' + (chenState.chen_keyword || '空'));
      chen_loadEntity(chenType);
    });

    chenDom.chenSearch.addEventListener('keydown', function (chenEvent) {
      if (chenEvent.key === 'Enter') {
        chenDom.chenSearchBtn.click();
      }
    });

    chenDom.chenReset.addEventListener('click', function () {
      chenDom.chenSearch.value = '';
      chenState.chen_keyword = '';
      chenState.chen_page = 1;
      chen_loadEntity(chenType);
    });

    chenDom.chenAdd.addEventListener('click', function () {
      chen_openContentModal(chenType, null);
    });

    chenDom.chenPrev.addEventListener('click', function () {
      if (chenState.chen_page > 1) {
        chenState.chen_page -= 1;
        chen_loadEntity(chenType);
      }
    });

    chenDom.chenNext.addEventListener('click', function () {
      if (chenState.chen_page < chenState.chen_total_page) {
        chenState.chen_page += 1;
        chen_loadEntity(chenType);
      }
    });
  });

  // 账号管理：新增账号
  const chenNewName = document.getElementById('chen_admin_new_name');
  const chenNewPwd = document.getElementById('chen_admin_new_pwd');
  const chenNewAdd = document.getElementById('chen_admin_new_add');

  chenNewAdd.addEventListener('click', async function () {
    const chenName = chenNewName.value.trim();
    const chenPwd = chenNewPwd.value;

    if (!/^[A-Za-z0-9_]{3,20}$/.test(chenName)) {
      chen_setPanelMsg('账号需为 3-20 位字母、数字或下划线', 'error');
      return;
    }
    if (chenPwd.length < 6) {
      chen_setPanelMsg('初始密码长度不能少于 6 位', 'error');
      return;
    }

    try {
      const chenResult = await chen_adminFetch(chenAdminUsersUrl, {
        method: 'POST',
        body: JSON.stringify({ chen_username: chenName, chen_password: chenPwd })
      });
      if (chenResult.code !== 0) {
        chen_setPanelMsg('新增失败：' + chenResult.msg, 'error');
        return;
      }
      chen_setPanelMsg(chenResult.msg, 'success');
      chenNewName.value = '';
      chenNewPwd.value = '';
      chenPage = 1;
      chen_loadUsers();
    } catch (chenErr) {
      console.error('【管理员】新增账号失败：', chenErr);
    }
  });

  // 仪表盘自动刷新：每 30 秒静默刷新一次（不在仪表盘视图或页面不可见时跳过）
  setInterval(function () {
    // 只在已登录、面板可见、停留在仪表盘时静默刷新，避免掉线后反复触发 401
    if (chenCurrentView === 'dashboard' && document.visibilityState === 'visible' &&
      chen_getToken() && !chenPanel.hidden) {
      chen_loadStats(true);
    }
  }, 30000);

  // 页面加载时若已有令牌，直接进入面板（默认仪表盘）
  if (chen_getToken()) {
    chen_showPanel();
    chen_switchView('dashboard');
  }
})();
