// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
// 功能：调用 POST /api/db/test 测试 MySQL 数据库连接并展示成功或失败提示

(function () {
  const chen_form = document.getElementById('chen_db-form');
  const chen_btn = document.getElementById('chen_submit');
  const chen_result = document.getElementById('chen_result');
  const chen_resultText = document.getElementById('chen_result-text');
  const chen_resultJson = document.getElementById('chen_result-json');

  function chen_setResult(chen_isSuccess, chen_message, chen_data) {
    chen_result.classList.remove('chen_db-success', 'chen_db-error');
    chen_result.classList.add(chen_isSuccess ? 'chen_db-success' : 'chen_db-error');
    chen_resultText.textContent = chen_message;
    chen_resultJson.textContent = chen_data ? JSON.stringify(chen_data, null, 2) : '';
  }

  chen_form.addEventListener('submit', function (chen_event) {
    chen_event.preventDefault();

    const chen_username = document.getElementById('chen_username').value.trim();
    const chen_password = document.getElementById('chen_password').value;
    const chen_host = document.getElementById('chen_host').value.trim() || '127.0.0.1';

    if (!chen_username) {
      chen_setResult(false, '用户名不能为空', null);
      console.error('【数据库测试】用户名不能为空');
      return;
    }

    chen_btn.disabled = true;
    chen_btn.textContent = '连接中…';
    chen_resultText.textContent = '正在连接数据库…';
    chen_resultJson.textContent = '';

    fetch('/api/db/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chen_username: chen_username,
        chen_password: chen_password,
        chen_host: chen_host
      })
    })
      .then(function (chen_res) {
        return chen_res.json();
      })
      .then(function (chen_resultData) {
        console.log('【数据库测试】接口返回：', chen_resultData);

        if (chen_resultData.code === 0) {
          const chen_info = '连接成功！MySQL 版本：' + chen_resultData.data.chen_version +
            '；可用数据库：' + chen_resultData.data.chen_databases.join('、');
          chen_setResult(true, chen_info, chen_resultData);
        } else {
          chen_setResult(false, '连接失败：' + chen_resultData.msg, chen_resultData);
          console.error('【数据库测试】连接失败：', chen_resultData.msg);
        }
      })
      .catch(function (chen_err) {
        chen_setResult(false, '请求失败：' + chen_err.message, null);
        console.error('【数据库测试】请求失败：', chen_err);
      })
      .finally(function () {
        chen_btn.disabled = false;
        chen_btn.textContent = '连接数据库';
      });
  });
})();
