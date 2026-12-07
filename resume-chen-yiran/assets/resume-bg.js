// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
// 功能：简历页面 Canvas 背景动画——低密度粒子网络，支持鼠标互动与自适应

(function () {
  var chenCanvas = document.getElementById('resume-bg');
  if (!chenCanvas) {
    return;
  }

  var chenCtx = chenCanvas.getContext('2d');
  var chenStyle = getComputedStyle(document.documentElement);
  var chenAccent = chenStyle.getPropertyValue('--accent').trim() || '#4cc9f0';
  var chenAccent2 = chenStyle.getPropertyValue('--accent2').trim() || '#8b5cf6';

  // 将十六进制颜色转为 rgb 字符串，便于拼接透明度
  function chenToRgb(chenHex) {
    var chenValue = chenHex.replace('#', '');
    if (chenValue.length === 3) {
      chenValue = chenValue.split('').map(function (chenChar) {
        return chenChar + chenChar;
      }).join('');
    }
    var chenNum = parseInt(chenValue, 16);
    if (isNaN(chenNum)) {
      return '76, 201, 240';
    }
    return [(chenNum >> 16) & 255, (chenNum >> 8) & 255, chenNum & 255].join(', ');
  }

  var chenRgb1 = chenToRgb(chenAccent);
  var chenRgb2 = chenToRgb(chenAccent2);

  var chenReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var chenWidth = 0;
  var chenHeight = 0;
  var chenDpr = 1;
  var chenParticles = [];
  var chenRaf = null;
  var chenPointer = { chenX: -9999, chenY: -9999, chenActive: false };
  var chenLinkDist = 132;

  function chenInitParticles() {
    var chenCount = Math.round(Math.min(96, Math.max(36, (chenWidth * chenHeight) / 19000)));
    chenParticles = [];
    for (var chenI = 0; chenI < chenCount; chenI++) {
      chenParticles.push({
        chenX: Math.random() * chenWidth,
        chenY: Math.random() * chenHeight,
        chenVx: (Math.random() - 0.5) * 0.26,
        chenVy: (Math.random() - 0.5) * 0.26,
        chenR: 0.9 + Math.random() * 1.5,
        chenAlpha: 0.28 + Math.random() * 0.42,
        chenMix: Math.random() < 0.58 ? chenRgb1 : chenRgb2
      });
    }
  }

  function chenResize() {
    chenDpr = Math.min(window.devicePixelRatio || 1, 2);
    chenWidth = chenCanvas.clientWidth || window.innerWidth;
    chenHeight = chenCanvas.clientHeight || window.innerHeight;
    chenCanvas.width = Math.round(chenWidth * chenDpr);
    chenCanvas.height = Math.round(chenHeight * chenDpr);
    chenCtx.setTransform(chenDpr, 0, 0, chenDpr, 0, 0);
    chenInitParticles();
    if (chenReduce) {
      chenDrawFrame();
    }
  }

  // 绘制一帧
  function chenDrawFrame() {
    chenCtx.clearRect(0, 0, chenWidth, chenHeight);

    var chenI;
    var chenJ;
    var chenA;
    var chenB;
    var chenDx;
    var chenDy;
    var chenDist;

    // 粒子连线
    for (chenI = 0; chenI < chenParticles.length; chenI++) {
      chenA = chenParticles[chenI];
      for (chenJ = chenI + 1; chenJ < chenParticles.length; chenJ++) {
        chenB = chenParticles[chenJ];
        chenDx = chenA.chenX - chenB.chenX;
        chenDy = chenA.chenY - chenB.chenY;
        chenDist = Math.sqrt(chenDx * chenDx + chenDy * chenDy);
        if (chenDist < chenLinkDist) {
          chenCtx.beginPath();
          chenCtx.strokeStyle = 'rgba(' + chenRgb1 + ', ' +
            ((1 - chenDist / chenLinkDist) * 0.17).toFixed(3) + ')';
          chenCtx.lineWidth = 1;
          chenCtx.moveTo(chenA.chenX, chenA.chenY);
          chenCtx.lineTo(chenB.chenX, chenB.chenY);
          chenCtx.stroke();
        }
      }
    }

    // 粒子与鼠标的连线
    if (chenPointer.chenActive) {
      for (chenI = 0; chenI < chenParticles.length; chenI++) {
        chenA = chenParticles[chenI];
        chenDx = chenA.chenX - chenPointer.chenX;
        chenDy = chenA.chenY - chenPointer.chenY;
        chenDist = Math.sqrt(chenDx * chenDx + chenDy * chenDy);
        if (chenDist < 168) {
          chenCtx.beginPath();
          chenCtx.strokeStyle = 'rgba(' + chenRgb1 + ', ' +
            ((1 - chenDist / 168) * 0.26).toFixed(3) + ')';
          chenCtx.lineWidth = 1;
          chenCtx.moveTo(chenA.chenX, chenA.chenY);
          chenCtx.lineTo(chenPointer.chenX, chenPointer.chenY);
          chenCtx.stroke();
        }
      }
    }

    // 粒子本体
    for (chenI = 0; chenI < chenParticles.length; chenI++) {
      chenA = chenParticles[chenI];
      chenCtx.beginPath();
      chenCtx.fillStyle = 'rgba(' + chenA.chenMix + ', ' + chenA.chenAlpha.toFixed(2) + ')';
      chenCtx.arc(chenA.chenX, chenA.chenY, chenA.chenR, 0, Math.PI * 2);
      chenCtx.fill();
    }
  }

  // 更新粒子位置
  function chenUpdate() {
    for (var chenI = 0; chenI < chenParticles.length; chenI++) {
      var chenP = chenParticles[chenI];
      chenP.chenX += chenP.chenVx;
      chenP.chenY += chenP.chenVy;

      // 鼠标轻微排斥
      if (chenPointer.chenActive) {
        var chenDx = chenP.chenX - chenPointer.chenX;
        var chenDy = chenP.chenY - chenPointer.chenY;
        var chenDist = Math.sqrt(chenDx * chenDx + chenDy * chenDy);
        if (chenDist > 0.1 && chenDist < 110) {
          var chenForce = (110 - chenDist) / 110 * 0.06;
          chenP.chenX += (chenDx / chenDist) * chenForce;
          chenP.chenY += (chenDy / chenDist) * chenForce;
        }
      }

      // 边界回绕
      if (chenP.chenX < -20) {
        chenP.chenX = chenWidth + 20;
      } else if (chenP.chenX > chenWidth + 20) {
        chenP.chenX = -20;
      }
      if (chenP.chenY < -20) {
        chenP.chenY = chenHeight + 20;
      } else if (chenP.chenY > chenHeight + 20) {
        chenP.chenY = -20;
      }
    }
  }

  function chenLoop() {
    chenUpdate();
    chenDrawFrame();
    chenRaf = window.requestAnimationFrame(chenLoop);
  }

  function chenStop() {
    if (chenRaf) {
      window.cancelAnimationFrame(chenRaf);
      chenRaf = null;
    }
  }

  function chenStart() {
    chenStop();
    if (!chenReduce) {
      chenRaf = window.requestAnimationFrame(chenLoop);
    }
  }

  // 鼠标位置（相对画布）
  window.addEventListener('pointermove', function (chenEvent) {
    chenPointer.chenX = chenEvent.clientX;
    chenPointer.chenY = chenEvent.clientY;
    chenPointer.chenActive = true;
  }, { passive: true });

  window.addEventListener('pointerleave', function () {
    chenPointer.chenActive = false;
  });

  // 尺寸变化防抖
  var chenResizeTimer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(chenResizeTimer);
    chenResizeTimer = window.setTimeout(function () {
      chenResize();
    }, 160);
  });

  // 页面不可见时暂停，节省资源
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      chenStop();
    } else {
      chenStart();
    }
  });

  chenResize();
  if (chenReduce) {
    chenDrawFrame();
  } else {
    chenStart();
  }
})();
