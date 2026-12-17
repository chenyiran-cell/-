// 姓名：陈依然 | 学号：24001010703 | 时间：2026-12-17 | 大模型：DeepSeek-V4.1-Flash
// 功能：自定义确认弹窗，替代浏览器原生 window.confirm，返回 Promise<boolean>

(function () {
  var maskEl = null;
  var cardTitle = null;
  var cardText = null;
  var okBtn = null;
  var cancelBtn = null;
  var resolveFn = null;

  // 创建弹窗 DOM（只创建一次，后续复用）
  function buildConfirm() {
    maskEl = document.createElement('div');
    maskEl.className = 'chen_confirm_mask';
    maskEl.hidden = true;

    var card = document.createElement('div');
    card.className = 'chen_confirm_card';

    cardTitle = document.createElement('p');
    cardTitle.className = 'chen_confirm_title';

    cardText = document.createElement('p');
    cardText.className = 'chen_confirm_text';

    var actions = document.createElement('div');
    actions.className = 'chen_confirm_actions';

    cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'chen_confirm_btn chen_confirm-btn-ghost';

    okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'chen_confirm_btn chen_confirm-btn-danger';

    actions.appendChild(cancelBtn);
    actions.appendChild(okBtn);
    card.appendChild(cardTitle);
    card.appendChild(cardText);
    card.appendChild(actions);
    maskEl.appendChild(card);
    document.body.appendChild(maskEl);

    // 点遮罩空白处视为取消
    maskEl.addEventListener('click', function (e) {
      if (e.target === maskEl) {
        closeConfirm(false);
      }
    });
    // ESC 关闭
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !maskEl.hidden) {
        closeConfirm(false);
      }
    });
  }

  // 关闭弹窗并回传结果
  function closeConfirm(ok) {
    if (maskEl) {
      maskEl.hidden = true;
    }
    if (resolveFn) {
      var fn = resolveFn;
      resolveFn = null;
      fn(ok);
    }
  }

  // 对外暴露：chen_confirm(提示文案, 选项).then(ok => {})
  window.chen_confirm = function (message, options) {
    options = options || {};
    if (!maskEl) {
      buildConfirm();
    }
    cardTitle.textContent = options.title || '操作确认';
    cardText.textContent = message || '确定执行该操作吗？';
    okBtn.textContent = options.okText || '确定';
    cancelBtn.textContent = options.cancelText || '取消';
    maskEl.hidden = false;

    // 先解绑上一次的事件，避免重复绑定
    okBtn.onclick = function () { closeConfirm(true); };
    cancelBtn.onclick = function () { closeConfirm(false); };

    return new Promise(function (resolve) {
      resolveFn = resolve;
    });
  };
})();
