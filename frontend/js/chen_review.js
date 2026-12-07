// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-16 | 大模型：DeepSeek-V4-Flash
// 功能：商业评论情感分析页面逻辑（上传 Excel、绘制饼状图、展示精选评论、控制台输出大模型数据）

(function () {
  const chen_apiUrl = '/api/review/analyze';

  const chen_drop = document.getElementById('chen_rv-drop');
  const chen_fileInput = document.getElementById('chen_rv-file');
  const chen_status = document.getElementById('chen_rv-status');
  const chen_result = document.getElementById('chen_rv-result');
  const chen_summary = document.getElementById('chen_rv-summary');
  const chen_legend = document.getElementById('chen_rv-legend');
  const chen_canvas = document.getElementById('chen_rv-canvas');
  const chen_selected = document.getElementById('chen_rv-selected');

  const chen_colors = { '好评': '#38a169', '中评': '#ed8936', '差评': '#e53e3e' };
  const chen_colorClasses = { '好评': 'good', '中评': 'mid', '差评': 'bad' };

  let chen_chartData = null;

  // 转义 HTML 特殊字符：评论来自用户上传的 Excel，必须转义后再拼进页面，避免标签被当作元素执行
  function chen_escape(chen_text) {
    return String(chen_text == null ? '' : chen_text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 设置状态提示
  function chen_setStatus(chen_text, chen_type) {
    chen_status.textContent = chen_text;
    chen_status.className = 'chen_rv-status' +
      (chen_type === 'success' ? ' chen_rv-status-success' : '') +
      (chen_type === 'error' ? ' chen_rv-status-error' : '');
  }

  // 绘制环形饼图
  function chen_drawChart() {
    if (!chen_chartData) {
      return;
    }

    const chen_ctx = chen_canvas.getContext('2d');
    const chen_dpr = window.devicePixelRatio || 1;
    const chen_width = 320;
    const chen_height = 260;
    chen_canvas.width = chen_width * chen_dpr;
    chen_canvas.height = chen_height * chen_dpr;
    chen_ctx.setTransform(chen_dpr, 0, 0, chen_dpr, 0, 0);
    chen_ctx.clearRect(0, 0, chen_width, chen_height);

    const chen_cx = chen_width / 2;
    const chen_cy = chen_height / 2;
    const chen_radius = 105;
    const chen_inner = 62;

    const chen_total = chen_chartData.reduce(function (chenSum, chenItem) {
      return chenSum + chenItem.chen_value;
    }, 0);

    if (chen_total === 0) {
      return;
    }

    let chen_startAngle = -Math.PI / 2;

    chen_chartData.forEach(function (chenItem) {
      const chenAngle = (chenItem.chen_value / chen_total) * Math.PI * 2;
      chen_ctx.beginPath();
      chen_ctx.moveTo(chen_cx, chen_cy);
      chen_ctx.arc(chen_cx, chen_cy, chen_radius, chen_startAngle, chen_startAngle + chenAngle);
      chen_ctx.closePath();
      chen_ctx.fillStyle = chen_colors[chenItem.chen_name];
      chen_ctx.fill();
      chen_startAngle += chenAngle;
    });

    // 挖空中心形成环形
    chen_ctx.beginPath();
    chen_ctx.arc(chen_cx, chen_cy, chen_inner, 0, Math.PI * 2);
    chen_ctx.fillStyle = '#ffffff';
    chen_ctx.fill();

    chen_ctx.textAlign = 'center';
    chen_ctx.fillStyle = '#8fa2b8';
    chen_ctx.font = '12px "Microsoft YaHei", sans-serif';
    chen_ctx.fillText('评论总数', chen_cx, chen_cy - 10);
    chen_ctx.fillStyle = '#1f3350';
    chen_ctx.font = 'bold 26px "Microsoft YaHei", sans-serif';
    chen_ctx.fillText(String(chen_total), chen_cx, chen_cy + 20);
  }

  // 渲染统计、图例与精选评论
  function chen_renderResult(chen_data) {
    chen_result.hidden = false;

    chen_summary.innerHTML =
      '<div class="chen_rv-stat chen_rv-stat-wide"><p class="chen_rv-stat-label">分析文件</p><p class="chen_rv-stat-value" style="font-size:15px">' +
      chen_escape(chen_data.chen_file_name) + '</p></div>' +
      '<div class="chen_rv-stat"><p class="chen_rv-stat-label">评论总数</p><p class="chen_rv-stat-value">' +
      chen_data.chen_total + '</p></div>' +
      '<div class="chen_rv-stat"><p class="chen_rv-stat-label">好评</p><p class="chen_rv-stat-value" style="color:#38a169">' +
      chen_data.chen_counts.chen_good + '</p></div>' +
      '<div class="chen_rv-stat"><p class="chen_rv-stat-label">中评</p><p class="chen_rv-stat-value" style="color:#ed8936">' +
      chen_data.chen_counts.chen_mid + '</p></div>' +
      '<div class="chen_rv-stat"><p class="chen_rv-stat-label">差评</p><p class="chen_rv-stat-value" style="color:#e53e3e">' +
      chen_data.chen_counts.chen_bad + '</p></div>';

    chen_chartData = [
      { chen_name: '好评', chen_value: chen_data.chen_counts.chen_good },
      { chen_name: '中评', chen_value: chen_data.chen_counts.chen_mid },
      { chen_name: '差评', chen_value: chen_data.chen_counts.chen_bad }
    ];

    chen_legend.innerHTML = chen_chartData.map(function (chen_item) {
      const chen_percent = chen_data.chen_total > 0
        ? ((chen_item.chen_value / chen_data.chen_total) * 100).toFixed(1)
        : '0.0';
      return '<li class="chen_rv-legend-item">' +
        '<span class="chen_rv-dot chen_rv-dot-' + chen_colorClasses[chen_item.chen_name] + '"></span>' +
        '<span>' + chen_item.chen_name + '</span>' +
        '<span class="chen_rv-legend-num">' + chen_item.chen_value + ' 条 · ' + chen_percent + '%</span>' +
        '</li>';
    }).join('');

    chen_drawChart();

    // 精选评论
    if (!chen_data.chen_selected || chen_data.chen_selected.length === 0) {
      chen_selected.innerHTML = '<li class="chen_rv-empty">暂无精选评论</li>';
      return;
    }

    chen_selected.innerHTML = chen_data.chen_selected.map(function (chen_item) {
      return '<li class="chen_rv-review chen_rv-review-' + chen_colorClasses[chen_item.chen_sentiment] + '">' +
        '<div class="chen_rv-review-top">' +
        '<span class="chen_rv-tag chen_rv-tag-' + chen_colorClasses[chen_item.chen_sentiment] + '">' +
        chen_escape(chen_item.chen_sentiment) + '</span>' +
        '<span>评论 #' + chen_escape(chen_item.chen_index) + '</span>' +
        '</div>' +
        '<p class="chen_rv-review-text">' + chen_escape(chen_item.chen_content) + '</p>' +
        '</li>';
    }).join('');
  }

  // 上传并分析
  function chen_analyzeFile(chen_file) {
    if (!chen_file) {
      return;
    }

    const chen_formData = new FormData();
    chen_formData.append('chen_file', chen_file);

    chen_setStatus('正在上传《' + chen_file.name + '》并调用大模型分析，请稍候…', '');
    chen_drop.classList.remove('chen_rv-drop-active');

    fetch(chen_apiUrl, {
      method: 'POST',
      body: chen_formData
    })
      .then(function (chen_res) {
        return chen_res.json();
      })
      .then(function (chen_result) {
        console.log('【评论分析】接口地址：' + chen_apiUrl);
        console.log('【评论分析】接口返回数据：', chen_result);

        if (chen_result.code !== 0) {
          chen_setStatus('分析失败：' + chen_result.msg, 'error');
          console.error('【评论分析】分析失败：', chen_result.msg);
          return;
        }

        // 控制台展示发送给大模型的数据与大模型返回的数据
        (chen_result.data.chen_llm_logs || []).forEach(function (chen_log, chen_index) {
          console.log('【评论分析】第 ' + (chen_index + 1) + ' 批发送给大模型的数据：', chen_log.chen_request);
          console.log('【评论分析】第 ' + (chen_index + 1) + ' 批大模型返回的数据：', chen_log.chen_response);
        });

        chen_setStatus('分析完成：共 ' + chen_result.data.chen_total + ' 条评论，好评 ' +
          chen_result.data.chen_counts.chen_good + ' 条，中评 ' +
          chen_result.data.chen_counts.chen_mid + ' 条，差评 ' +
          chen_result.data.chen_counts.chen_bad + ' 条。', 'success');
        chen_renderResult(chen_result.data);
      })
      .catch(function (chen_err) {
        chen_setStatus('请求失败：' + chen_err.message, 'error');
        console.error('【评论分析】请求失败：', chen_err);
      })
      .finally(function () {
        chen_fileInput.value = '';
      });
  }

  chen_drop.addEventListener('click', function () {
    chen_fileInput.click();
  });

  chen_fileInput.addEventListener('change', function () {
    chen_analyzeFile(chen_fileInput.files[0]);
  });

  chen_drop.addEventListener('dragover', function (chen_event) {
    chen_event.preventDefault();
    chen_drop.classList.add('chen_rv-drop-active');
  });

  chen_drop.addEventListener('dragleave', function () {
    chen_drop.classList.remove('chen_rv-drop-active');
  });

  chen_drop.addEventListener('drop', function (chen_event) {
    chen_event.preventDefault();
    chen_drop.classList.remove('chen_rv-drop-active');
    chen_analyzeFile(chen_event.dataTransfer.files[0]);
  });

  window.addEventListener('resize', chen_drawChart);
})();
