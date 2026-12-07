// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
// 功能：请求后端实时天气接口并渲染大连天气页面，支持手动刷新与每 10 分钟自动刷新

(function () {
  const CHEN_API_ALL = '/api/weather/all';
  const CHEN_API_REFRESH = '/api/weather/refresh';
  const CHEN_AUTO_MS = 10 * 60 * 1000;

  const chenRefreshBtn = document.getElementById('chen_refresh-btn');
  const chenLiveMeta = document.getElementById('chen_live-meta');
  let chenLoading = false;

  // 按天气现象选择顶部背景图
  function chen_backgroundOf(chenCond) {
    const chenText = String(chenCond || '');
    if (chenText.indexOf('雪') >= 0) return 'images/weather_snow2.jpg';
    if (chenText.indexOf('雨') >= 0 || chenText.indexOf('雷') >= 0) return 'images/weather_rain.jpg';
    if (chenText.indexOf('雾') >= 0 || chenText.indexOf('云') >= 0 || chenText.indexOf('阴') >= 0) return 'images/weather_sunset.jpg';
    return 'images/weather_sunny.jpg';
  }

  // 格式化更新时间
  function chen_timeText(chenValue) {
    if (!chenValue) return '--';
    const chenDate = new Date(chenValue);
    if (isNaN(chenDate.getTime())) return String(chenValue);
    return chenDate.toLocaleString('zh-CN', { hour12: false });
  }

  // 填充顶部实时天气
  function chen_renderCurrent(chen_current) {
    if (!chen_current) {
      return;
    }
    document.getElementById('chen_city').textContent = chen_current.chen_city;
    document.getElementById('chen_temp').textContent = chen_current.chen_temp;
    document.getElementById('chen_cond').textContent = chen_current.chen_cond;
    document.getElementById('chen_aqi').textContent = chen_current.chen_aqi;
    document.getElementById('chen_humidity').textContent = chen_current.chen_humidity + '%';
    document.getElementById('chen_wind').textContent = chen_current.chen_wind;
    document.getElementById('chen_tip').textContent = chen_current.chen_tip;

    // 背景图随实况天气变化
    const chenBg = document.getElementById('chen_hero-bg');
    const chenSrc = chen_backgroundOf(chen_current.chen_cond);
    if (chenBg && chenBg.getAttribute('src') !== chenSrc) {
      chenBg.setAttribute('src', chenSrc);
    }
  }

  // 渲染逐小时预报
  function chen_renderHourly(chen_list) {
    const chen_box = document.getElementById('chen_hourly-list');
    chen_box.innerHTML = '';
    chen_list.forEach(function (chen_item) {
      const chen_li = document.createElement('li');
      chen_li.className = 'chen_hourly-item';
      chen_li.innerHTML =
        '<span>' + chen_item.chen_hour_label + '</span>' +
        '<span class="chen_hourly-cond">' + chen_item.chen_cond + '</span>' +
        '<span class="chen_hourly-temp">' + chen_item.chen_temp + '°</span>';
      chen_box.appendChild(chen_li);
    });
  }

  // 渲染未来几天预报
  function chen_renderForecast(chen_list) {
    const chen_box = document.getElementById('chen_forecast-list');
    chen_box.innerHTML = '';
    chen_list.forEach(function (chen_item) {
      const chen_li = document.createElement('li');
      chen_li.className = 'chen_forecast-item';
      chen_li.innerHTML =
        '<img class="chen_forecast-pic" src="images/' + chen_item.chen_icon + '" alt="' + chen_item.chen_cond + '">' +
        '<span class="chen_forecast-name">' + chen_item.chen_day_label + '</span>' +
        '<span class="chen_forecast-desc">' + chen_item.chen_cond + ' ' +
        chen_item.chen_temp_low + '~' + chen_item.chen_temp_high + '°</span>';
      chen_box.appendChild(chen_li);
    });
  }

  // 渲染天气热榜
  function chen_renderHot(chen_list) {
    const chen_box = document.getElementById('chen_hot-list');
    chen_box.innerHTML = '';
    chen_list.forEach(function (chen_item, chen_index) {
      const chen_li = document.createElement('li');
      chen_li.className = 'chen_hot-item';
      chen_li.innerHTML =
        '<span class="chen_hot-rank chen_hot-rank-' + (chen_index + 1) + '">' + (chen_index + 1) + '</span>' +
        '<img class="chen_hot-pic" src="images/' + chen_item.chen_image + '" alt="' + chen_item.chen_title + '">' +
        '<div class="chen_hot-info">' +
        '<p class="chen_hot-title">' + chen_item.chen_title + '</p>' +
        '<p class="chen_hot-num">热度 ' + chen_item.chen_heat + ' · 点赞 ' + chen_item.chen_likes +
        ' · 评论 ' + chen_item.chen_comments + '</p>' +
        '</div>';
      chen_box.appendChild(chen_li);
    });
  }

  // 数据来源与更新时间
  function chen_renderMeta(chen_meta, chen_current) {
    if (!chenLiveMeta) return;
    const chenSource = (chen_meta && chen_meta.chen_source) || '数据库';
    const chenTime = chen_timeText((chen_meta && chen_meta.chen_update_time) || (chen_current && chen_current.chen_update_time));
    chenLiveMeta.textContent = '数据来源：' + chenSource + ' · 更新于 ' + chenTime + ' · 每 10 分钟自动刷新';
  }

  // 渲染原始 JSON 数据
  function chen_renderJson(chen_data) {
    document.getElementById('chen_api-json').textContent = JSON.stringify(chen_data, null, 2);
  }

  // 请求接口并渲染
  function chen_load(chen_force) {
    if (chenLoading) {
      return;
    }
    chenLoading = true;

    const chenUrl = chen_force ? CHEN_API_REFRESH : CHEN_API_ALL;
    const chenOptions = chen_force ? { method: 'POST' } : undefined;

    if (chenRefreshBtn) {
      chenRefreshBtn.disabled = true;
      chenRefreshBtn.textContent = chen_force ? '正在联网刷新…' : '加载中…';
    }

    fetch(chenUrl, chenOptions)
      .then(function (chen_res) {
        return chen_res.json();
      })
      .then(function (chen_result) {
        console.log('【大连天气】接口地址：' + chenUrl);
        console.log('【大连天气】接口返回数据：', chen_result);

        if (chen_result.code !== 0) {
          console.error('【大连天气】接口返回异常：', chen_result.msg);
          if (chenLiveMeta) {
            chenLiveMeta.textContent = '刷新失败：' + chen_result.msg;
          }
          document.getElementById('chen_api-json').textContent = JSON.stringify(chen_result, null, 2);
          return;
        }

        const chen_data = chen_result.data;
        chen_renderCurrent(chen_data.chenCurrent);
        chen_renderHourly(chen_data.chenHourly);
        chen_renderForecast(chen_data.chenForecast);
        chen_renderHot(chen_data.chenHot);
        chen_renderMeta(chen_data.chenMeta, chen_data.chenCurrent);
        chen_renderJson(chen_result);
      })
      .catch(function (chen_err) {
        console.error('【大连天气】请求接口失败：', chen_err);
        if (chenLiveMeta) {
          chenLiveMeta.textContent = '请求失败：' + chen_err.message;
        }
        document.getElementById('chen_api-json').textContent = '请求接口失败：' + chen_err.message;
      })
      .finally(function () {
        chenLoading = false;
        if (chenRefreshBtn) {
          chenRefreshBtn.disabled = false;
          chenRefreshBtn.textContent = '刷新实时天气';
        }
      });
  }

  // 手动刷新按钮
  if (chenRefreshBtn) {
    chenRefreshBtn.addEventListener('click', function () {
      console.log('【大连天气】用户点击手动刷新');
      chen_load(true);
    });
  }

  // 首次加载 + 每 10 分钟自动刷新
  chen_load(false);
  setInterval(function () {
    console.log('【大连天气】定时自动刷新');
    chen_load(false);
  }, CHEN_AUTO_MS);
})();
