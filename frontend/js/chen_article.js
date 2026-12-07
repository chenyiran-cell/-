// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
// 功能：图文列表页交互——关键字搜索、按账号点赞、按点赞偏好排序、AI 刷新生成图文

(function () {
  const CHEN_API_LIST = '/api/article/list';
  const CHEN_API_LIKE = '/api/article/like';
  const CHEN_API_GENERATE = '/api/article/generate';

  const chenListBox = document.getElementById('chen_article-list');
  const chenJsonBox = document.getElementById('chen_article-json');
  const chenCountBox = document.getElementById('chen_article-count');
  const chenStatus = document.getElementById('chen_article-status');
  const chenSearchInput = document.getElementById('chen_search-input');
  const chenSearchBtn = document.getElementById('chen_search-btn');
  const chenResetBtn = document.getElementById('chen_search-reset');
  const chenGenerateBtn = document.getElementById('chen_generate-btn');

  // 当前登录账号（登录守卫已保证存在）
  let chenUser = null;
  try {
    chenUser = JSON.parse(localStorage.getItem('chen_login_user') || 'null');
  } catch (chenErr) {
    chenUser = null;
  }
  const chenUsername = chenUser && chenUser.chen_username ? chenUser.chen_username : '';
  let chenKeyword = '';

  // 转义文本，避免内容中的尖括号破坏结构
  function chen_escape(chenText) {
    return String(chenText == null ? '' : chenText)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // 渲染单条图文卡片
  function chen_renderItem(chen_item) {
    const chen_li = document.createElement('li');
    chen_li.className = 'chen_article-item';

    const chenAiBadge = chen_item.chen_ai
      ? '<span class="chen_article-badge">AI 实时生成</span>'
      : '<span class="chen_article-badge chen_article-badge-seed">往期图文</span>';

    const chenLikeText = (chen_item.chen_liked ? '已赞 ' : '点赞 ') + chen_item.chen_likes;
    const chenLikeClass = chen_item.chen_liked ? 'chen_article-like chen_article-like-on' : 'chen_article-like';

    chen_li.innerHTML =
      '<img class="chen_article-pic" src="images/' + chen_escape(chen_item.chen_image) + '" alt="' + chen_escape(chen_item.chen_title) + '">' +
      '<div class="chen_article-body">' +
      '<div class="chen_article-tagline">' + chenAiBadge +
      (chen_item.chen_score > 0 ? '<span class="chen_article-fav">按你的点赞偏好推荐</span>' : '') +
      '</div>' +
      '<h2 class="chen_article-name"><a class="chen_article-name-link" href="article-detail.html?chen_id=' + chen_item.chen_id + '">' + chen_escape(chen_item.chen_title) + '</a></h2>' +
      '<p class="chen_article-summary">' + chen_escape(chen_item.chen_summary) + '</p>' +
      '<p class="chen_article-content">' + chen_escape(chen_item.chen_content) + '</p>' +
      '<p class="chen_article-meta">' +
      '<span>作者：' + chen_escape(chen_item.chen_author) + '</span>' +
      '<span>阅读 ' + chen_item.chen_views + '</span>' +
      '<span>' + chen_escape(String(chen_item.chen_publish_time).replace('T', ' ').slice(0, 16)) + '</span>' +
      '<button type="button" class="' + chenLikeClass + '" data-chen-id="' + chen_item.chen_id + '">♥ ' + chenLikeText + '</button>' +
      '<a class="chen_article-more" href="article-detail.html?chen_id=' + chen_item.chen_id + '">阅读全文 ›</a>' +
      '</p>' +
      '</div>';

    return chen_li;
  }

  // 请求列表接口并渲染
  function chen_load(chen_quiet) {
    const chenParams = [];
    if (chenKeyword) {
      chenParams.push('chen_keyword=' + encodeURIComponent(chenKeyword));
    }
    if (chenUsername) {
      chenParams.push('chen_username=' + encodeURIComponent(chenUsername));
    }
    const chenUrl = CHEN_API_LIST + (chenParams.length > 0 ? '?' + chenParams.join('&') : '');

    if (!chen_quiet) {
      chenStatus.textContent = '正在加载图文…';
    }

    fetch(chenUrl)
      .then(function (chen_res) {
        return chen_res.json();
      })
      .then(function (chen_result) {
        console.log('【图文列表】接口地址：' + chenUrl);
        console.log('【图文列表】接口返回数据：', chen_result);

        chenJsonBox.textContent = JSON.stringify(chen_result, null, 2);

        if (chen_result.code !== 0) {
          console.error('【图文列表】接口返回异常：', chen_result.msg);
          chenListBox.innerHTML = '<li class="chen_article-empty">加载失败：' + chen_escape(chen_result.msg) + '</li>';
          chenStatus.textContent = '加载失败：' + chen_result.msg;
          return;
        }

        const chen_list = chen_result.data || [];
        chenCountBox.textContent = chen_list.length;
        chenListBox.innerHTML = '';

        const chenFavCount = chen_list.filter(function (chenItem) {
          return chenItem.chen_score > 0;
        }).length;

        if (chen_list.length === 0) {
          chenListBox.innerHTML = '<li class="chen_article-empty">没有找到匹配的图文，换个关键字试试</li>';
          chenStatus.textContent = '没有找到匹配的图文';
          return;
        }

        chen_list.forEach(function (chen_item) {
          chenListBox.appendChild(chen_renderItem(chen_item));
        });

        chenStatus.textContent = (chenKeyword ? '搜索“' + chenKeyword + '”' : '全部图文') + '：共 ' + chen_list.length + ' 条' +
          (chenFavCount > 0 ? '，其中 ' + chenFavCount + ' 条按你的点赞偏好排在前面' : '');
      })
      .catch(function (chen_err) {
        console.error('【图文列表】请求接口失败：', chen_err);
        chenListBox.innerHTML = '<li class="chen_article-empty">请求接口失败：' + chen_escape(chen_err.message) + '</li>';
        chenStatus.textContent = '请求接口失败：' + chen_err.message;
        chenJsonBox.textContent = '请求接口失败：' + chen_err.message;
      });
  }

  // 点赞 / 取消点赞
  function chen_toggleLike(chenButton) {
    const chenArticleId = Number(chenButton.getAttribute('data-chen-id'));
    if (!chenArticleId) {
      return;
    }
    if (!chenUsername) {
      chenStatus.textContent = '请先登录后再点赞';
      return;
    }

    chenButton.disabled = true;
    fetch(CHEN_API_LIKE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chen_article_id: chenArticleId, chen_username: chenUsername })
    })
      .then(function (chen_res) {
        return chen_res.json();
      })
      .then(function (chen_result) {
        console.log('【图文点赞】接口返回数据：', chen_result);
        if (chen_result.code !== 0) {
          console.error('【图文点赞】操作失败：', chen_result.msg);
          chenStatus.textContent = '点赞失败：' + chen_result.msg;
          return;
        }
        chenStatus.textContent = chen_result.msg + '，列表已按你的点赞偏好重新排序';
        // 重新拉取列表，使偏好排序立即生效
        chen_load(true);
      })
      .catch(function (chen_err) {
        console.error('【图文点赞】请求失败：', chen_err);
        chenStatus.textContent = '点赞请求失败：' + chen_err.message;
      })
      .finally(function () {
        chenButton.disabled = false;
      });
  }

  // AI 刷新图文
  function chen_generate() {
    chenGenerateBtn.disabled = true;
    chenGenerateBtn.textContent = 'AI 生成中…';
    chenStatus.textContent = '正在结合大连实时天气生成新图文，请稍候…';

    fetch(CHEN_API_GENERATE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chen_username: chenUsername })
    })
      .then(function (chen_res) {
        return chen_res.json();
      })
      .then(function (chen_result) {
        console.log('【AI 图文】接口返回数据：', chen_result);
        if (chen_result.code !== 0) {
          console.error('【AI 图文】生成失败：', chen_result.msg);
          chenStatus.textContent = 'AI 生成失败：' + chen_result.msg;
          return;
        }
        chenStatus.textContent = chen_result.msg + '，已刷新列表';
        chen_load(true);
      })
      .catch(function (chen_err) {
        console.error('【AI 图文】请求失败：', chen_err);
        chenStatus.textContent = 'AI 生成请求失败：' + chen_err.message;
      })
      .finally(function () {
        chenGenerateBtn.disabled = false;
        chenGenerateBtn.textContent = 'AI 刷新图文';
      });
  }

  // 搜索
  chenSearchBtn.addEventListener('click', function () {
    chenKeyword = chenSearchInput.value.trim();
    console.log('【图文搜索】关键字：' + (chenKeyword || '空'));
    chen_load(false);
  });

  chenSearchInput.addEventListener('keydown', function (chenEvent) {
    if (chenEvent.key === 'Enter') {
      chenSearchBtn.click();
    }
  });

  chenResetBtn.addEventListener('click', function () {
    chenSearchInput.value = '';
    chenKeyword = '';
    console.log('【图文搜索】已重置关键字');
    chen_load(false);
  });

  chenGenerateBtn.addEventListener('click', chen_generate);

  // 点赞按钮事件委托
  chenListBox.addEventListener('click', function (chenEvent) {
    const chenButton = chenEvent.target.closest('.chen_article-like');
    if (chenButton) {
      chen_toggleLike(chenButton);
    }
  });

  console.log('【图文列表】当前账号：' + (chenUsername || '未登录'));
  chen_load(false);
})();
