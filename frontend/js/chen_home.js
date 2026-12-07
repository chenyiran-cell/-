// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
// 功能：新首页与接口说明页共用脚本（canvas 粒子背景、卡片入场、侧栏高亮、代码复制）

(function () {
  /* ---------- 首页：后台入口按角色显示 ---------- */
  const chenAdminEntries = document.querySelectorAll('.chen_home-admin-only');

  if (chenAdminEntries.length) {
    let chenLoginUser = null;
    try {
      chenLoginUser = JSON.parse(localStorage.getItem('chen_login_user') || 'null');
    } catch (chenErr) {
      chenLoginUser = null;
    }

    if (chenLoginUser && chenLoginUser.chen_role === 'admin') {
      Array.prototype.forEach.call(chenAdminEntries, function (chenEntry) {
        chenEntry.classList.remove('chen_home-hidden');
      });
      console.log('【首页】当前为管理员，显示后台入口');
    } else {
      console.log('【首页】当前非管理员，隐藏后台入口');
    }
  }
  /* ---------- 首页：轻量粒子背景 ---------- */
  const chen_canvas = document.getElementById('chen_home_canvas');

  if (chen_canvas) {
    const chen_ctx = chen_canvas.getContext('2d');
    const chen_points = [];
    let chen_w = 0;
    let chen_h = 0;
    let chen_raf = null;

    function chen_resizeCanvas() {
      chen_w = chen_canvas.width = window.innerWidth;
      chen_h = chen_canvas.height = window.innerHeight;

      const chen_count = Math.min(80, Math.floor(chen_w / 18));
      chen_points.length = 0;
      for (let chen_i = 0; chen_i < chen_count; chen_i++) {
        chen_points.push({
          chen_x: Math.random() * chen_w,
          chen_y: Math.random() * chen_h,
          chen_r: Math.random() * 1.8 + 0.7,
          chen_vx: (Math.random() - 0.5) * 0.26,
          chen_vy: (Math.random() - 0.5) * 0.26,
          chen_alpha: Math.random() * 0.35 + 0.18
        });
      }
    }

    function chen_frame() {
      chen_ctx.clearRect(0, 0, chen_w, chen_h);

      for (let chen_i = 0; chen_i < chen_points.length; chen_i++) {
        const chen_p1 = chen_points[chen_i];

        for (let chen_j = chen_i + 1; chen_j < chen_points.length; chen_j++) {
          const chen_p2 = chen_points[chen_j];
          const chen_dx = chen_p1.chen_x - chen_p2.chen_x;
          const chen_dy = chen_p1.chen_y - chen_p2.chen_y;
          const chen_dist = Math.sqrt(chen_dx * chen_dx + chen_dy * chen_dy);

          if (chen_dist < 130) {
            chen_ctx.beginPath();
            chen_ctx.strokeStyle = 'rgba(43, 108, 176, ' + (0.13 * (1 - chen_dist / 130)).toFixed(3) + ')';
            chen_ctx.lineWidth = 0.9;
            chen_ctx.moveTo(chen_p1.chen_x, chen_p1.chen_y);
            chen_ctx.lineTo(chen_p2.chen_x, chen_p2.chen_y);
            chen_ctx.stroke();
          }
        }
      }

      for (let chen_k = 0; chen_k < chen_points.length; chen_k++) {
        const chen_p = chen_points[chen_k];

        chen_p.chen_x += chen_p.chen_vx;
        chen_p.chen_y += chen_p.chen_vy;

        if (chen_p.chen_x < 0 || chen_p.chen_x > chen_w) {
          chen_p.chen_vx *= -1;
        }
        if (chen_p.chen_y < 0 || chen_p.chen_y > chen_h) {
          chen_p.chen_vy *= -1;
        }

        chen_ctx.beginPath();
        chen_ctx.fillStyle = 'rgba(31, 111, 139, ' + chen_p.chen_alpha.toFixed(3) + ')';
        chen_ctx.arc(chen_p.chen_x, chen_p.chen_y, chen_p.chen_r, 0, Math.PI * 2);
        chen_ctx.fill();
      }

      chen_raf = window.requestAnimationFrame(chen_frame);
    }

    const chen_reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener('resize', chen_resizeCanvas);
    chen_resizeCanvas();

    if (chen_reduce && chen_reduce.matches) {
      chen_ctx.clearRect(0, 0, chen_w, chen_h);
    } else {
      chen_frame();
    }
  }

  /* ---------- 首页：卡片入场 ---------- */
  const chen_cards = document.querySelectorAll('.chen_home-card');

  if (chen_cards.length && 'IntersectionObserver' in window) {
    const chen_io = new IntersectionObserver(function (chen_entries) {
      chen_entries.forEach(function (chen_entry) {
        if (chen_entry.isIntersecting) {
          chen_entry.target.classList.add('chen_home-in');
          chen_io.unobserve(chen_entry.target);
        }
      });
    }, { threshold: 0.18 });

    chen_cards.forEach(function (chen_card, chen_index) {
      chen_card.style.transitionDelay = chen_index * 0.08 + 's';
      chen_io.observe(chen_card);
    });
  } else {
    chen_cards.forEach(function (chen_card) {
      chen_card.classList.add('chen_home-in');
    });
  }

  /* ---------- 说明页：侧栏当前页高亮 ---------- */
  const chen_page = document.body.getAttribute('data-chen-page');

  if (chen_page) {
    const chen_active = document.querySelector('.chen_doc-side-link[data-chen-page="' + chen_page + '"]');
    if (chen_active) {
      chen_active.classList.add('chen_doc-active');
    }
  }

  /* ---------- 说明页：代码块复制 ---------- */
  const chen_copies = document.querySelectorAll('.chen_doc-copy');

  if (chen_copies.length) {
    let chen_toast = document.querySelector('.chen_doc-toast');
    if (!chen_toast) {
      chen_toast = document.createElement('div');
      chen_toast.className = 'chen_doc-toast';
      chen_toast.textContent = '已复制到剪贴板';
      document.body.appendChild(chen_toast);
    }

    let chen_toastTimer = null;

    function chen_showToast(chen_text) {
      chen_toast.textContent = chen_text;
      chen_toast.classList.add('chen_doc-toast-on');
      window.clearTimeout(chen_toastTimer);
      chen_toastTimer = window.setTimeout(function () {
        chen_toast.classList.remove('chen_doc-toast-on');
      }, 1600);
    }

    chen_copies.forEach(function (chen_btn) {
      chen_btn.addEventListener('click', function () {
        const chen_targetId = chen_btn.getAttribute('data-chen-copy');
        const chen_target = chen_targetId ? document.getElementById(chen_targetId) : null;

        if (!chen_target) {
          return;
        }

        const chen_text = chen_target.innerText;

        function chen_done() {
          chen_showToast('已复制到剪贴板');
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(chen_text).then(chen_done).catch(function () {
            chen_showToast('复制失败，请手动选择');
          });
        } else {
          const chen_area = document.createElement('textarea');
          chen_area.value = chen_text;
          document.body.appendChild(chen_area);
          chen_area.select();
          try {
            document.execCommand('copy');
            chen_done();
          } catch (chen_err) {
            chen_showToast('复制失败，请手动选择');
          }
          document.body.removeChild(chen_area);
        }
      });
    });
  }
})();
