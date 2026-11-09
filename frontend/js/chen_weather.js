// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
// 功能：请求后端 /api/weather/all 接口并渲染大连天气页面数据

(function () {
  const chen_apiUrl = '/api/weather/all';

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

  // 渲染原始 JSON 数据
  function chen_renderJson(chen_data) {
    document.getElementById('chen_api-json').textContent = JSON.stringify(chen_data, null, 2);
  }

  // 请求接口
  fetch(chen_apiUrl)
    .then(function (chen_res) {
      return chen_res.json();
    })
    .then(function (chen_result) {
      console.log('【大连天气】接口地址：' + chen_apiUrl);
      console.log('【大连天气】接口返回数据：', chen_result);

      if (chen_result.code !== 0) {
        console.error('【大连天气】接口返回异常：', chen_result.msg);
        document.getElementById('chen_api-json').textContent = JSON.stringify(chen_result, null, 2);
        return;
      }

      const chen_data = chen_result.data;
      chen_renderCurrent(chen_data.chenCurrent);
      chen_renderHourly(chen_data.chenHourly);
      chen_renderForecast(chen_data.chenForecast);
      chen_renderHot(chen_data.chenHot);
      chen_renderJson(chen_result);
    })
    .catch(function (chen_err) {
      console.error('【大连天气】请求接口失败：', chen_err);
      document.getElementById('chen_api-json').textContent = '请求接口失败：' + chen_err.message;
    });
})();
