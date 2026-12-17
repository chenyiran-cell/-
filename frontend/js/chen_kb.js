// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-12 | 大模型：DeepSeek-V4-Flash
// 功能：知识库页面逻辑（文件上传解析、文件列表、知识库问答）

(function () {
  const chen_uploadUrl = '/api/kb/upload';
  const chen_filesUrl = '/api/kb/files';
  const chen_askUrl = '/api/kb/ask';

  // 当前登录账号：知识库文件与问答结果按账号隔离
  let chen_user = null;
  try {
    chen_user = JSON.parse(localStorage.getItem('chen_login_user') || 'null');
  } catch (chen_err) {
    chen_user = null;
  }
  const chen_username = chen_user && chen_user.chen_username ? chen_user.chen_username : '';
  const chen_userQuery = '?chen_username=' + encodeURIComponent(chen_username);

  const chen_drop = document.getElementById('chen_kb-drop');
  const chen_fileInput = document.getElementById('chen_kb-file');
  const chen_status = document.getElementById('chen_kb-upload-status');
  const chen_fileList = document.getElementById('chen_kb-file-list');
  const chen_fileCount = document.getElementById('chen_kb-file-count');
  const chen_askForm = document.getElementById('chen_kb-ask-form');
  const chen_question = document.getElementById('chen_kb-question');
  const chen_askBtn = document.getElementById('chen_kb-ask-btn');
  const chen_answer = document.getElementById('chen_kb-answer');
  const chen_apiJson = document.getElementById('chen_kb-api-json');

  // 文件大小格式化
  function chen_formatSize(chen_bytes) {
    if (chen_bytes < 1024) {
      return chen_bytes + ' B';
    }
    if (chen_bytes < 1024 * 1024) {
      return (chen_bytes / 1024).toFixed(1) + ' KB';
    }
    return (chen_bytes / 1024 / 1024).toFixed(2) + ' MB';
  }

  // 设置上传状态提示
  function chen_setStatus(chen_text, chen_type) {
    chen_status.textContent = chen_text;
    chen_status.className = 'chen_kb-upload-status' +
      (chen_type === 'success' ? ' chen_kb-status-success' : '') +
      (chen_type === 'error' ? ' chen_kb-status-error' : '');
  }

  // 渲染知识库文件列表（逐节点用 textContent 构建，避免文件名中的特殊字符被当作 HTML 解析）
  function chen_renderFiles(chen_files) {
    chen_fileCount.textContent = chen_files.length;
    chen_fileList.innerHTML = '';

    if (chen_files.length === 0) {
      chen_fileList.innerHTML = '<li class="chen_kb-empty">知识库暂无文件，请先上传资料</li>';
      return;
    }

    chen_files.forEach(function (chen_item) {
      const chen_li = document.createElement('li');
      chen_li.className = 'chen_kb-file-item';

      const chen_type = document.createElement('span');
      chen_type.className = 'chen_kb-file-type' +
        (chen_item.chen_file_type === 'pdf' ? ' chen_kb-file-type-pdf' : '');
      chen_type.textContent = chen_item.chen_file_type;

      const chen_info = document.createElement('div');
      chen_info.className = 'chen_kb-file-info';

      const chen_name = document.createElement('p');
      chen_name.className = 'chen_kb-file-name';
      chen_name.textContent = chen_item.chen_file_name;

      const chen_meta = document.createElement('p');
      chen_meta.className = 'chen_kb-file-meta';
      chen_meta.textContent = chen_formatSize(chen_item.chen_file_size) + ' · ' +
        chen_item.chen_chunk_count + ' 个片段 · ' +
        String(chen_item.chen_upload_time).replace('T', ' ').slice(0, 16);

      const chen_del = document.createElement('button');
      chen_del.type = 'button';
      chen_del.className = 'chen_kb-file-del';
      chen_del.textContent = '删除';
      chen_del.setAttribute('data-chen-id', chen_item.chen_id);

      chen_info.appendChild(chen_name);
      chen_info.appendChild(chen_meta);
      chen_li.appendChild(chen_type);
      chen_li.appendChild(chen_info);
      chen_li.appendChild(chen_del);
      chen_fileList.appendChild(chen_li);
    });
  }

  // 删除单个知识库文件（连同其文本片段与磁盘文件）
  function chen_removeFile(chen_id) {
    // 弹出自定义确认框，确认后才执行删除
    chen_confirm('确定删除这份资料吗？删除后引用它的片段将同时失效。', { title: '删除确认', okText: '删除' })
      .then(function (ok) {
        if (!ok) { return; }

        chen_setStatus('正在删除资料…', '');

        fetch(chen_filesUrl + '/' + chen_id + chen_userQuery, { method: 'DELETE' })
          .then(function (chen_res) {
            return chen_res.json();
          })
          .then(function (chen_result) {
            console.log('【知识库】删除接口返回：', chen_result);
            if (chen_result.code === 0) {
              chen_setStatus('已删除《' + chen_result.data.chen_file_name + '》，片段同步清理。', 'success');
              chen_loadFiles();
            } else {
              chen_setStatus('删除失败：' + chen_result.msg, 'error');
            }
          })
          .catch(function (chen_err) {
            chen_setStatus('删除请求失败：' + chen_err.message, 'error');
            console.error('【知识库】删除请求失败：', chen_err);
          });
      });
  }

  // 加载文件列表
  function chen_loadFiles() {
    fetch(chen_filesUrl + chen_userQuery)
      .then(function (chen_res) {
        return chen_res.json();
      })
      .then(function (chen_result) {
        console.log('【知识库】文件列表接口返回：', chen_result);
        chen_apiJson.textContent = JSON.stringify(chen_result, null, 2);

        if (chen_result.code !== 0) {
          console.error('【知识库】文件列表查询失败：', chen_result.msg);
          chen_fileList.innerHTML = '<li class="chen_kb-empty">文件列表加载失败：' + chen_result.msg + '</li>';
          return;
        }
        chen_renderFiles(chen_result.data || []);
      })
      .catch(function (chen_err) {
        console.error('【知识库】文件列表请求失败：', chen_err);
        chen_fileList.innerHTML = '<li class="chen_kb-empty">文件列表请求失败：' + chen_err.message + '</li>';
      });
  }

  // 上传文件
  function chen_uploadFile(chen_file) {
    if (!chen_file) {
      return;
    }

    const chen_formData = new FormData();
    chen_formData.append('chen_file', chen_file);
    chen_formData.append('chen_username', chen_username);

    chen_setStatus('正在上传并解析《' + chen_file.name + '》…', '');
    chen_drop.classList.remove('chen_kb-drop-active');

    fetch(chen_uploadUrl, {
      method: 'POST',
      body: chen_formData
    })
      .then(function (chen_res) {
        return chen_res.json();
      })
      .then(function (chen_result) {
        console.log('【知识库】上传接口返回：', chen_result);

        if (chen_result.code === 0) {
          chen_setStatus('上传成功：《' + chen_result.data.chen_file_name + '》解析出 ' +
            chen_result.data.chen_chunk_count + ' 个文本片段，已写入知识库。', 'success');
          chen_loadFiles();
        } else {
          chen_setStatus('上传失败：' + chen_result.msg, 'error');
          console.error('【知识库】上传失败：', chen_result.msg);
        }
      })
      .catch(function (chen_err) {
        chen_setStatus('上传请求失败：' + chen_err.message, 'error');
        console.error('【知识库】上传请求失败：', chen_err);
      })
      .finally(function () {
        chen_fileInput.value = '';
      });
  }

  // 拖拽上传
  chen_drop.addEventListener('click', function () {
    chen_fileInput.click();
  });

  chen_fileInput.addEventListener('change', function () {
    chen_uploadFile(chen_fileInput.files[0]);
  });

  chen_drop.addEventListener('dragover', function (chen_event) {
    chen_event.preventDefault();
    chen_drop.classList.add('chen_kb-drop-active');
  });

  chen_drop.addEventListener('dragleave', function () {
    chen_drop.classList.remove('chen_kb-drop-active');
  });

  chen_drop.addEventListener('drop', function (chen_event) {
    chen_event.preventDefault();
    chen_drop.classList.remove('chen_kb-drop-active');
    chen_uploadFile(chen_event.dataTransfer.files[0]);
  });

  // 知识库问答
  chen_askForm.addEventListener('submit', function (chen_event) {
    chen_event.preventDefault();
    const chen_text = chen_question.value.trim();

    if (!chen_text) {
      return;
    }

    chen_askBtn.disabled = true;
    chen_askBtn.textContent = '检索中';
    chen_answer.innerHTML = '<p class="chen_kb-answer-placeholder">正在检索知识库并生成回答…</p>';

    fetch(chen_askUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chen_question: chen_text, chen_username: chen_username })
    })
      .then(function (chen_res) {
        return chen_res.json();
      })
      .then(function (chen_result) {
        console.log('【知识库】问答接口返回：', chen_result);

        if (chen_result.code !== 0) {
          chen_answer.innerHTML = '<p class="chen_kb-answer-placeholder">回答失败：' + chen_result.msg + '</p>';
          console.error('【知识库】问答失败：', chen_result.msg);
          return;
        }

        const chen_sources = chen_result.data.chen_sources || [];
        let chen_html = '<div class="chen_kb-answer-text chen_kb-md">' +
          window.chen_renderMarkdown(chen_result.data.chen_answer) + '</div>';

        if (chen_sources.length > 0) {
          chen_html += '<div class="chen_kb-sources"><p class="chen_kb-sources-title">引用资料（' +
            chen_sources.length + ' 条）</p>';
          chen_sources.forEach(function (chen_source) {
            chen_html += '<p class="chen_kb-source">· ' + chen_source.chen_file_name +
              ' 第 ' + chen_source.chen_chunk_index + ' 段：' + chen_source.chen_preview + '</p>';
          });
          chen_html += '</div>';
        }

        chen_answer.innerHTML = chen_html;
      })
      .catch(function (chen_err) {
        chen_answer.innerHTML = '<p class="chen_kb-answer-placeholder">请求失败：' + chen_err.message + '</p>';
        console.error('【知识库】问答请求失败：', chen_err);
      })
      .finally(function () {
        chen_askBtn.disabled = false;
        chen_askBtn.textContent = '提问';
      });
  });

  // 文件列表删除按钮（事件委托，列表刷新后依然有效）
  chen_fileList.addEventListener('click', function (chen_event) {
    const chen_btn = chen_event.target.closest('.chen_kb-file-del');
    if (chen_btn) {
      chen_removeFile(chen_btn.getAttribute('data-chen-id'));
    }
  });

  chen_loadFiles();
})();
