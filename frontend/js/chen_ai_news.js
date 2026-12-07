// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
// 功能：AI 新闻列表——前端通过 supabase-js 直连 Supabase 的 chen_ai_news 表

(function () {
  const chenSupabaseUrl = 'https://mtrrbfaqtzcfndnpqknc.supabase.co';
  const chenSupabaseKey = 'sb_publishable_0THQfWp8T-sRTGkudGl0uQ_4TbxgRfe';
  const chenTableName = 'chen_ai_news';
  const chenPageSize = 5;

  const chenLoadedEl = document.getElementById('chen_news-loaded');
  const chenTotalEl = document.getElementById('chen_news-total');
  const chenStatusEl = document.getElementById('chen_news_status');
  const chenListEl = document.getElementById('chen_news_list');
  const chenSearchInput = document.getElementById('chen_news_search');
  const chenSearchBtn = document.getElementById('chen_news_search_btn');
  const chenResetBtn = document.getElementById('chen_news_reset');
  const chenChips = Array.prototype.slice.call(document.querySelectorAll('.chen_news-chip'));
  const chenMoreBtn = document.getElementById('chen_news_more');

  const chenModal = document.getElementById('chen_news_modal');
  const chenModalBadge = document.getElementById('chen_news_modal_badge');
  const chenModalTitle = document.getElementById('chen_news_modal_title');
  const chenModalMeta = document.getElementById('chen_news_modal_meta');
  const chenModalContent = document.getElementById('chen_news_modal_content');
  const chenModalClose = document.getElementById('chen_news_modal_close');

  // 列表状态：关键字、分类、已加载数据、总数、是否加载中
  let chenKeyword = '';
  let chenCategory = 'all';
  let chenRows = [];
  let chenTotal = 0;
  let chenLoading = false;

  if (typeof supabase === 'undefined') {
    chenStatusEl.textContent = 'supabase-js 未加载，请检查 js/vendor/supabase-js.min.js';
    console.error('【AI新闻】未找到 supabase 全局对象');
    return;
  }

  const chenClient = supabase.createClient(chenSupabaseUrl, chenSupabaseKey);
  console.log('【AI新闻】已创建 Supabase 客户端：', chenSupabaseUrl);

  // 时间格式化：2026-11-23 09:20
  function chen_formatTime(chenValue) {
    if (!chenValue) {
      return '--';
    }
    const chenDate = new Date(chenValue);
    if (isNaN(chenDate.getTime())) {
      return String(chenValue);
    }
    const chenPad = function (chenNum) {
      return chenNum < 10 ? '0' + chenNum : String(chenNum);
    };
    return chenDate.getFullYear() + '-' + chenPad(chenDate.getMonth() + 1) + '-' +
      chenPad(chenDate.getDate()) + ' ' + chenPad(chenDate.getHours()) + ':' +
      chenPad(chenDate.getMinutes());
  }

  // 分类对应的徽标样式
  function chen_badgeClass(chenCat) {
    const chenMap = {
      '产品应用': 'chen_news-badge chen_news-badge-product',
      '行业动态': 'chen_news-badge chen_news-badge-industry',
      '研究前沿': 'chen_news-badge chen_news-badge-research',
      '政策与治理': 'chen_news-badge chen_news-badge-policy'
    };
    return chenMap[chenCat] || 'chen_news-badge';
  }

  function chen_setStatus(chenText, chenIsError) {
    chenStatusEl.textContent = chenText;
    chenStatusEl.style.color = chenIsError ? '#ffd2d2' : 'rgba(255, 255, 255, 0.88)';
  }

  // 详情弹窗
  function chen_openDetail(chenItem) {
    chenModalBadge.textContent = chenItem.chen_category;
    chenModalBadge.className = chen_badgeClass(chenItem.chen_category);
    chenModalTitle.textContent = chenItem.chen_title;
    chenModalMeta.textContent = chenItem.chen_source + ' · ' + (chenItem.chen_author || '编辑部') +
      ' · ' + chen_formatTime(chenItem.chen_published_at) + ' · 阅读 ' + chenItem.chen_view_count;
    chenModalContent.textContent = chenItem.chen_content;
    chenModal.hidden = false;
  }

  function chen_closeDetail() {
    chenModal.hidden = true;
  }

  // 渲染单条新闻卡片
  function chen_createItem(chenItem) {
    const chenLi = document.createElement('li');
    chenLi.className = 'chen_news-item';
    chenLi.setAttribute('data-chen-cat', chenItem.chen_category);

    const chenTop = document.createElement('div');
    chenTop.className = 'chen_news-topline';

    const chenBadge = document.createElement('span');
    chenBadge.className = chen_badgeClass(chenItem.chen_category);
    chenBadge.textContent = chenItem.chen_category;
    chenTop.appendChild(chenBadge);

    if (chenItem.chen_is_top) {
      const chenPin = document.createElement('span');
      chenPin.className = 'chen_news-pin';
      chenPin.textContent = '置顶';
      chenTop.appendChild(chenPin);
    }
    chenLi.appendChild(chenTop);

    const chenTitle = document.createElement('p');
    chenTitle.className = 'chen_news-item-title';
    chenTitle.textContent = chenItem.chen_title;
    chenLi.appendChild(chenTitle);

    const chenSummary = document.createElement('p');
    chenSummary.className = 'chen_news-summary';
    chenSummary.textContent = chenItem.chen_summary;
    chenLi.appendChild(chenSummary);

    const chenTags = document.createElement('div');
    chenTags.className = 'chen_news-tags';
    (chenItem.chen_tags || []).forEach(function (chenTag) {
      const chenTagEl = document.createElement('span');
      chenTagEl.className = 'chen_news-tag';
      chenTagEl.textContent = '#' + chenTag;
      chenTags.appendChild(chenTagEl);
    });
    if (chenTags.children.length) {
      chenLi.appendChild(chenTags);
    }

    const chenMeta = document.createElement('p');
    chenMeta.className = 'chen_news-meta';
    chenMeta.textContent = chenItem.chen_source + ' · ' + (chenItem.chen_author || '编辑部') +
      ' · ' + chen_formatTime(chenItem.chen_published_at) + ' · 阅读 ' + chenItem.chen_view_count;
    chenLi.appendChild(chenMeta);

    chenLi.addEventListener('click', function () {
      chen_openDetail(chenItem);
    });

    return chenLi;
  }

  function chen_renderList() {
    chenListEl.innerHTML = '';
    if (chenRows.length === 0) {
      const chenEmpty = document.createElement('li');
      chenEmpty.className = 'chen_news-empty';
      chenEmpty.textContent = chenKeyword || chenCategory !== 'all'
        ? '没有匹配的新闻，试试换个关键字或分类'
        : '暂无新闻数据';
      chenListEl.appendChild(chenEmpty);
    } else {
      chenRows.forEach(function (chenItem) {
        chenListEl.appendChild(chen_createItem(chenItem));
      });
    }

    chenLoadedEl.textContent = chenRows.length;
    chenTotalEl.textContent = chenTotal;
    chenMoreBtn.hidden = chenRows.length >= chenTotal;

    if (chenTotal === 0) {
      chen_setStatus(chenKeyword || chenCategory !== 'all' ? '没有找到匹配的新闻' : '暂无新闻数据', false);
    } else {
      chen_setStatus('共 ' + chenTotal + ' 条新闻，已显示 ' + chenRows.length + ' 条（点击卡片查看全文）', false);
    }
  }

  // 从 Supabase 加载新闻：chenAppend 为 true 时追加下一页
  async function chen_loadNews(chenAppend) {
    if (chenLoading) {
      return;
    }
    chenLoading = true;
    chenMoreBtn.disabled = true;

    if (!chenAppend) {
      chenRows = [];
      chenTotal = 0;
      chenListEl.innerHTML = '<li class="chen_news-empty">新闻加载中…</li>';
      chen_setStatus('正在从 Supabase 加载新闻…', false);
    }

    try {
      let chenQuery = chenClient.from(chenTableName).select('*', { count: 'exact' });

      const chenKw = chenKeyword.replace(/[,()%]/g, ' ').trim();
      if (chenKw) {
        chenQuery = chenQuery.or(
          'chen_title.ilike.%' + chenKw + '%,chen_summary.ilike.%' + chenKw +
          '%,chen_content.ilike.%' + chenKw + '%'
        );
      }
      if (chenCategory !== 'all') {
        chenQuery = chenQuery.eq('chen_category', chenCategory);
      }

      const chenFrom = chenAppend ? chenRows.length : 0;
      const chenResult = await chenQuery
        .order('chen_is_top', { ascending: false })
        .order('chen_published_at', { ascending: false })
        .range(chenFrom, chenFrom + chenPageSize - 1);

      console.log('【AI新闻】Supabase 返回：', chenResult);

      if (chenResult.error) {
        console.error('【AI新闻】查询失败：', chenResult.error);
        chen_setStatus('加载失败：' + chenResult.error.message, true);
        if (!chenAppend) {
          chenListEl.innerHTML = '<li class="chen_news-empty">加载失败，请稍后重试</li>';
        }
        return;
      }

      chenTotal = chenResult.count || 0;
      chenRows = chenAppend ? chenRows.concat(chenResult.data || []) : (chenResult.data || []);
      chen_renderList();
    } catch (chenErr) {
      console.error('【AI新闻】请求异常：', chenErr);
      chen_setStatus('请求异常：' + chenErr.message, true);
      if (!chenAppend) {
        chenListEl.innerHTML = '<li class="chen_news-empty">请求异常，请检查网络后重试</li>';
      }
    } finally {
      chenLoading = false;
      chenMoreBtn.disabled = false;
    }
  }

  // 搜索
  chenSearchBtn.addEventListener('click', function () {
    chenKeyword = chenSearchInput.value.trim();
    console.log('【AI新闻】搜索关键字：' + (chenKeyword || '空'));
    chen_loadNews(false);
  });

  chenSearchInput.addEventListener('keydown', function (chenEvent) {
    if (chenEvent.key === 'Enter') {
      chenSearchBtn.click();
    }
  });

  chenResetBtn.addEventListener('click', function () {
    chenSearchInput.value = '';
    chenKeyword = '';
    chenCategory = 'all';
    chenChips.forEach(function (chenChip) {
      chenChip.classList.toggle('chen_news-chip-on', chenChip.getAttribute('data-chen-category') === 'all');
    });
    chen_loadNews(false);
  });

  // 分类筛选
  chenChips.forEach(function (chenChip) {
    chenChip.addEventListener('click', function () {
      chenCategory = chenChip.getAttribute('data-chen-category');
      chenChips.forEach(function (chenOther) {
        chenOther.classList.toggle('chen_news-chip-on', chenOther === chenChip);
      });
      console.log('【AI新闻】切换分类：' + chenCategory);
      chen_loadNews(false);
    });
  });

  // 加载更多
  chenMoreBtn.addEventListener('click', function () {
    chen_loadNews(true);
  });

  // 弹窗关闭
  chenModalClose.addEventListener('click', chen_closeDetail);
  chenModal.addEventListener('click', function (chenEvent) {
    if (chenEvent.target === chenModal) {
      chen_closeDetail();
    }
  });
  document.addEventListener('keydown', function (chenEvent) {
    if (chenEvent.key === 'Escape' && !chenModal.hidden) {
      chen_closeDetail();
    }
  });

  // 首次加载
  chen_loadNews(false);
})();
