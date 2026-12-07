/* 姓名：陈依然 | 学号：24001010703 | 四级项目2 下导航脚本 */
/*
 * 作用：把顶部导航的全部入口搬到页面底部，未选中项按 0.8 等比缩小（图标 16px、文字 10px），
 * 当前页对应的那一项保持原尺寸（图标 20px、文字 12px）并高亮；导航项多于一屏时可横向滑动。
 */
(function () {
  'use strict';

  // 导航项配置：文案、目标页面与字体图标类名，顺序与顶部导航一致
  var CHEN_DOCK_ITEMS = [
    { chen_text: '首页', chen_href: 'index.html', chen_icon: 'icon-shouye' },
    { chen_text: '大连天气', chen_href: 'weather.html', chen_icon: 'icon-shuaxin' },
    { chen_text: '天气图文', chen_href: 'article.html', chen_icon: 'icon-fabu' },
    { chen_text: 'AI 新闻', chen_href: 'ai-news.html', chen_icon: 'icon-tongzhi' },
    { chen_text: '知识库', chen_href: 'kb.html', chen_icon: 'icon-shoucangxuanzhong' },
    { chen_text: '评论分析', chen_href: 'reviews.html', chen_icon: 'icon-pinglun' },
    { chen_text: '图像语音', chen_href: 'ai.html', chen_icon: 'icon-jia' },
    { chen_text: '多轮对话', chen_href: 'chat.html', chen_icon: 'icon-sixin' },
    { chen_text: '个人中心', chen_href: 'profile.html', chen_icon: 'icon-wode' },
    { chen_text: '登录 / 注册', chen_href: 'login.html', chen_icon: 'icon-denglu-weixindenglu' }
  ];

  // 取当前页面文件名，用于判断哪一项是选中态
  function chenCurrentPage() {
    var chenPath = window.location.pathname.split('/');
    var chenName = chenPath[chenPath.length - 1];
    return chenName === '' ? 'index.html' : chenName;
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

      // 图标用字体图标，与顶部导航的文字入口一一对应
      var chenIcon = document.createElement('i');
      chenIcon.className = 'iconfont ' + chenItem.chen_icon;
      chenLink.appendChild(chenIcon);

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
