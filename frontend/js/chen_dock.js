/* 姓名：陈依然 | 学号：24001010703 | 四级项目2 下导航脚本 */
/*
 * 作用：把顶部导航的全部入口搬到页面底部，未选中项按 0.8 等比缩小（图标 16px、文字 10px），
 * 当前页对应的那一项保持原尺寸（图标 20px、文字 12px）并高亮；导航项多于一屏时可横向滑动。
 * 图标统一用内联 SVG 线性图标（24×24、stroke 1.8、圆头圆角），避免实心与线性混排。
 */
(function () {
  'use strict';

  // 线性图标路径：统一 24×24 坐标系，只描边不填充
  var CHEN_ICONS = {
    shouye: ['M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z'],
    tianqi: ['M7.5 15.5h8.8a3.4 3.4 0 0 0 .3-6.8 4.4 4.4 0 0 0-8.3 1.2 3.3 3.3 0 0 0-.8 5.6z',
             'M9.5 18.5v1.8', 'M13.5 18.5v1.8'],
    tuwen: ['M4 5.5h16v13H4z', 'M4 15.5l4.5-4 3.2 2.8 3.3-3.3L20 16', 'M8.6 9.6a1.1 1.1 0 1 0 .01 0'],
    xinwen: ['M5 4.5h10.5v15H5z', 'M15.5 8.5H19v10a1 1 0 0 1-1 1h-2.5', 'M7.8 8h5', 'M7.8 11.5h5', 'M7.8 15h3.2'],
    zhishiku: ['M12 6.4C10 4.9 7.6 4.4 5 4.4v13.2c2.6 0 5 .5 7 2 2-1.5 4.4-2 7-2V4.4c-2.6 0-5 .5-7 2z', 'M12 6.4v13.2'],
    pinglun: ['M4.5 5.5h15v10h-8l-4.5 4v-4H4.5z', 'M8 9h8', 'M8 12h5'],
    tuxiang: ['M3.5 9h3l1.6-2.2h7.8L17.5 9h3v10.5h-17z', 'M12 16.6a2.9 2.9 0 1 0 .01 0'],
    duihua: ['M3.5 4.5h11v6.6h-6.4L5 13.9v-2.8H3.5z', 'M9 12.5h11.5v6h-2.6v2.6l-2.7-2.6H9z'],
    wode: ['M12 11.6a3.4 3.4 0 1 0 .01 0', 'M4.8 20.2c0-3.5 3.3-5.9 7.2-5.9s7.2 2.4 7.2 5.9'],
    denglu: ['M14 4.6h5.4v14.8H14', 'M4.2 12h10.6', 'M11.4 8.4 15 12l-3.6 3.6']
  };

  // 导航项配置：文案、目标页面与图标键名，顺序与顶部导航一致
  var CHEN_DOCK_ITEMS = [
    { chen_text: '首页', chen_href: 'index.html', chen_icon: 'shouye' },
    { chen_text: '大连天气', chen_href: 'weather.html', chen_icon: 'tianqi' },
    { chen_text: '天气图文', chen_href: 'article.html', chen_icon: 'tuwen' },
    { chen_text: 'AI 新闻', chen_href: 'ai-news.html', chen_icon: 'xinwen' },
    { chen_text: '知识库', chen_href: 'kb.html', chen_icon: 'zhishiku' },
    { chen_text: '评论分析', chen_href: 'reviews.html', chen_icon: 'pinglun' },
    { chen_text: '图像语音', chen_href: 'ai.html', chen_icon: 'tuxiang' },
    { chen_text: '多轮对话', chen_href: 'chat.html', chen_icon: 'duihua' },
    { chen_text: '个人中心', chen_href: 'profile.html', chen_icon: 'wode' },
    { chen_text: '登录 / 注册', chen_href: 'login.html', chen_icon: 'denglu' }
  ];

  // 取当前页面文件名，用于判断哪一项是选中态
  // 详情页、注册页等子页面归到它所属的导航入口，避免底部导航全灰
  var CHEN_PAGE_ALIAS = {
    'article-detail.html': 'article.html',
    'register.html': 'login.html',
    'supabase-chat.html': 'chat.html',
    'database.html': 'kb.html'
  };

  function chenCurrentPage() {
    var chenPath = window.location.pathname.split('/');
    var chenName = chenPath[chenPath.length - 1];
    if (chenName === '') { chenName = 'index.html'; }
    return CHEN_PAGE_ALIAS[chenName] || chenName;
  }

  // 生成一个 SVG 线性图标
  function chenBuildIcon(chenKey) {
    var chenNs = 'http://www.w3.org/2000/svg';
    var chenSvg = document.createElementNS(chenNs, 'svg');
    chenSvg.setAttribute('class', 'chen_dock-icon');
    chenSvg.setAttribute('viewBox', '0 0 24 24');
    chenSvg.setAttribute('aria-hidden', 'true');
    (CHEN_ICONS[chenKey] || []).forEach(function (chenD) {
      var chenPath = document.createElementNS(chenNs, 'path');
      chenPath.setAttribute('d', chenD);
      chenSvg.appendChild(chenPath);
    });
    return chenSvg;
  }

  // 生成导航条并插入到 body 末尾
  function chenRenderDock() {
    var chenPage = chenCurrentPage();
    var chenDock = document.createElement('nav');
    chenDock.className = 'chen_dock';
    chenDock.setAttribute('aria-label', '底部导航');

    var chenTrack = document.createElement('div');
    chenTrack.className = 'chen_dock-track';

    CHEN_DOCK_ITEMS.forEach(function (chenItem) {
      var chenLink = document.createElement('a');
      chenLink.className = 'chen_dock-item';
      chenLink.href = chenItem.chen_href;
      chenLink.appendChild(chenBuildIcon(chenItem.chen_icon));

      var chenLabel = document.createElement('span');
      chenLabel.textContent = chenItem.chen_text;
      chenLink.appendChild(chenLabel);

      if (chenItem.chen_href === chenPage) {
        chenLink.className += ' chen_dock-item-active';
      }
      chenTrack.appendChild(chenLink);
    });

    chenDock.appendChild(chenTrack);
    document.body.appendChild(chenDock);
    document.body.classList.add('chen_dock-on');

    // 让当前页那一项出现在可视区域中间，避免进来先看到一屏未选中项
    var chenActive = chenTrack.querySelector('.chen_dock-item-active');
    if (chenActive) {
      chenTrack.scrollLeft = Math.max(
        0,
        chenActive.offsetLeft - chenTrack.clientWidth / 2 + chenActive.offsetWidth / 2
      );
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', chenRenderDock);
  } else {
    chenRenderDock();
  }
})();
