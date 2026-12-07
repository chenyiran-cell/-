// 姓名：陈依然 | 学号：24001010703 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 功能：图文详情页逻辑——从 URL 中取 chen_id，调用详情接口渲染完整内容，并联动点赞与相关推荐

(function () {
  const chenDetailApi = '/api/article/detail/';
  const chenListApi = '/api/article/list';
  const chenLikeApi = '/api/article/like';

  const chenCard = document.getElementById('chen_detail_card');
  const chenStatus = document.getElementById('chen_detail_status');
  const chenCrumb = document.getElementById('chen_detail_crumb');
  const chenRelated = document.getElementById('chen_detail_related');
  const chenQueryBox = document.getElementById('chen_detail_query');

  // 当前登录账号
  let chenUser = null;
  try {
    chenUser = JSON.parse(localStorage.getItem('chen_login_user') || 'null');
  } catch (chenErr) {
    chenUser = null;
  }
  const chenUsername = chenUser && chenUser.chen_username ? chenUser.chen_username : '';

  // URL 传参：article-detail.html?chen_id=3
  const chenSearch = window.location.search;
  const chenParams = new URLSearchParams(chenSearch);
  const chenArticleId = Number(chenParams.get('chen_id'));
  chenQueryBox.textContent = chenSearch || '（未携带参数）';
  console.log('【详情页】URL 参数：', chenSearch, '| 解析出的 chen_id：', chenArticleId);

  function chen_escape(chenText) {
    return String(chenText == null ? '' : chenText)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function chen_showError(chenText) {
    chenCard.innerHTML = '<p class="chen_detail_status">' + chen_escape(chenText) + '</p>' +
      '<p class="chen_detail_status"><a class="chen_detail_back" href="article.html">‹ 返回图文列表</a></p>';
  }

  // 渲染详情主体
  function chen_renderDetail(chenItem) {
    chenCrumb.textContent = chenItem.chen_title;

    const chenBadge = chenItem.chen_ai
      ? '<span class="chen_detail_badge chen_detail_badge-ai">AI 实时生成</span>'
      : '<span class="chen_detail_badge">往期图文</span>';

    chenCard.innerHTML =
      chenBadge +
      '<h1 class="chen_detail_title">' + chen_escape(chenItem.chen_title) + '</h1>' +
      '<div class="chen_detail_meta">' +
      '<span>作者：' + chen_escape(chenItem.chen_author) + '</span>' +
      '<span>发布时间：' + chen_escape(String(chenItem.chen_publish_time).replace('T', ' ').slice(0, 16)) + '</span>' +
      '<span>阅读量：' + chenItem.chen_views + '</span>' +
      '<span>点赞：' + chenItem.chen_likes + '</span>' +
      '</div>' +
      '<img class="chen_detail_cover" src="images/' + chen_escape(chenItem.chen_image) + '" alt="' + chen_escape(chenItem.chen_title) + '">' +
      '<p class="chen_detail_lead">' + chen_escape(chenItem.chen_summary) + '</p>' +
      '<p class="chen_detail_body">' + chen_escape(chenItem.chen_content) + '</p>' +
      '<div class="chen_detail_tools">' +
      '<button type="button" class="chen_detail_like" id="chen_detail_like_btn">♥ 点赞</button>' +
      '<a class="chen_detail_back" href="article.html">‹ 返回图文列表</a>' +
      '<span class="chen_detail_msg" id="chen_detail_msg"></span>' +
      '</div>';

    const chenLikeBtn = document.getElementById('chen_detail_like_btn');
    chenLikeBtn.addEventListener('click', function () {
      chen_toggleLike(chenItem, chenLikeBtn);
    });
  }

  // 点赞 / 取消点赞
  async function chen_toggleLike(chenItem, chenBtn) {
    const chenMsg = document.getElementById('chen_detail_msg');

    if (!chenUsername) {
      chenMsg.textContent = '请先登录再点赞';
      return;
    }

    chenBtn.disabled = true;
    try {
      const chenRes = await fetch(chenLikeApi, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chen_article_id: chenItem.chen_id, chen_username: chenUsername })
      });
      const chenResult = await chenRes.json();
      console.log('【详情页点赞】返回：', chenResult);

      if (chenResult.code !== 0) {
        chenMsg.textContent = chenResult.msg;
        return;
      }

      chenItem.chen_likes = chenResult.data.chen_likes;
      chenBtn.classList.toggle('chen_detail_like-on', chenResult.data.chen_liked);
      chenBtn.textContent = (chenResult.data.chen_liked ? '♥ 已点赞 ' : '♥ 点赞 ') + chenResult.data.chen_likes;
      chenMsg.textContent = chenResult.msg;
      const chenLikeMeta = chenCard.querySelector('.chen_detail_meta span:last-child');
      if (chenLikeMeta) {
        chenLikeMeta.textContent = '点赞：' + chenResult.data.chen_likes;
      }
    } catch (chenErr) {
      console.error('【详情页点赞】失败：', chenErr);
      chenMsg.textContent = '点赞失败：' + chenErr.message;
    } finally {
      chenBtn.disabled = false;
    }
  }

  // 相关推荐：取列表接口前 4 条且排除当前文章
  async function chen_loadRelated() {
    try {
      const chenRes = await fetch(chenListApi);
      const chenResult = await chenRes.json();
      if (chenResult.code !== 0) {
        chenRelated.innerHTML = '<li class="chen_detail_empty">推荐加载失败</li>';
        return;
      }

      const chenList = (chenResult.data || []).filter(function (chenItem) {
        return chenItem.chen_id !== chenArticleId;
      }).slice(0, 4);

      if (chenList.length === 0) {
        chenRelated.innerHTML = '<li class="chen_detail_empty">暂无其他图文</li>';
        return;
      }

      chenRelated.innerHTML = chenList.map(function (chenItem) {
        return '<li><a href="article-detail.html?chen_id=' + chenItem.chen_id + '">' +
          chen_escape(chenItem.chen_title) + '</a></li>';
      }).join('');
    } catch (chenErr) {
      console.error('【详情页】相关推荐加载失败：', chenErr);
      chenRelated.innerHTML = '<li class="chen_detail_empty">推荐加载失败</li>';
    }
  }

  // 按 id 请求详情
  async function chen_loadDetail() {
    if (!chenArticleId) {
      console.warn('【详情页】URL 中没有合法的 chen_id 参数');
      chen_showError('缺少图文编号（chen_id），请从图文列表点击进入');
      return;
    }

    try {
      const chenRes = await fetch(chenDetailApi + chenArticleId);
      const chenResult = await chenRes.json();
      console.log('【详情页】详情接口返回：', chenResult);

      if (chenResult.code !== 0 || !chenResult.data) {
        chen_showError('图文不存在或已被删除：' + chenResult.msg);
        return;
      }

      chen_renderDetail(chenResult.data);
      chen_loadRelated();
    } catch (chenErr) {
      console.error('【详情页】加载失败：', chenErr);
      chen_showError('详情加载失败：' + chenErr.message);
    }
  }

  chen_loadDetail();
})();
