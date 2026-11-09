// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
// 功能：首页 canvas 背景动画（漂浮粒子 + 粒子连线 + 光晕）

(function () {
  const chen_canvas = document.getElementById('chen_canvas');
  if (!chen_canvas) {
    return;
  }

  const chen_ctx = chen_canvas.getContext('2d');
  let chen_particles = [];
  let chen_width = 0;
  let chen_height = 0;

  // 根据窗口大小初始化画布与粒子
  function chen_resize() {
    chen_width = chen_canvas.width = window.innerWidth;
    chen_height = chen_canvas.height = window.innerHeight;

    const chen_count = Math.min(110, Math.floor(chen_width / 14));
    chen_particles = [];
    for (let chen_i = 0; chen_i < chen_count; chen_i++) {
      chen_particles.push({
        chen_x: Math.random() * chen_width,
        chen_y: Math.random() * chen_height,
        chen_r: Math.random() * 2.2 + 0.8,
        chen_vx: (Math.random() - 0.5) * 0.35,
        chen_vy: (Math.random() - 0.5) * 0.35,
        chen_alpha: Math.random() * 0.5 + 0.25
      });
    }
  }

  // 绘制单帧动画
  function chen_draw() {
    chen_ctx.clearRect(0, 0, chen_width, chen_height);

    // 粒子连线
    for (let chen_i = 0; chen_i < chen_particles.length; chen_i++) {
      const chen_p1 = chen_particles[chen_i];
      for (let chen_j = chen_i + 1; chen_j < chen_particles.length; chen_j++) {
        const chen_p2 = chen_particles[chen_j];
        const chen_dx = chen_p1.chen_x - chen_p2.chen_x;
        const chen_dy = chen_p1.chen_y - chen_p2.chen_y;
        const chen_dist = Math.sqrt(chen_dx * chen_dx + chen_dy * chen_dy);

        if (chen_dist < 140) {
          chen_ctx.beginPath();
          chen_ctx.strokeStyle = 'rgba(150, 214, 255, ' + (0.16 * (1 - chen_dist / 140)) + ')';
          chen_ctx.lineWidth = 0.8;
          chen_ctx.moveTo(chen_p1.chen_x, chen_p1.chen_y);
          chen_ctx.lineTo(chen_p2.chen_x, chen_p2.chen_y);
          chen_ctx.stroke();
        }
      }
    }

    // 粒子本体
    for (let chen_k = 0; chen_k < chen_particles.length; chen_k++) {
      const chen_p = chen_particles[chen_k];

      chen_p.chen_x += chen_p.chen_vx;
      chen_p.chen_y += chen_p.chen_vy;

      if (chen_p.chen_x < 0 || chen_p.chen_x > chen_width) {
        chen_p.chen_vx *= -1;
      }
      if (chen_p.chen_y < 0 || chen_p.chen_y > chen_height) {
        chen_p.chen_vy *= -1;
      }

      chen_ctx.beginPath();
      chen_ctx.fillStyle = 'rgba(190, 232, 255, ' + chen_p.chen_alpha + ')';
      chen_ctx.arc(chen_p.chen_x, chen_p.chen_y, chen_p.chen_r, 0, Math.PI * 2);
      chen_ctx.fill();
    }

    requestAnimationFrame(chen_draw);
  }

  window.addEventListener('resize', chen_resize);
  chen_resize();
  chen_draw();
})();
