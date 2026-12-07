// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-16 | 大模型：Qwen3-VL-32B（图像）、SenseVoiceSmall（语音）
// 功能：AI 图像识别（上传图片）与语音识别（现场麦克风录音后转写）页面逻辑

(function () {
  const chen_visionUrl = '/api/ai/vision';
  const chen_asrUrl = '/api/ai/asr';
  const chen_maxRecordSeconds = 60;

  const chen_imgDrop = document.getElementById('chen_ai-img-drop');
  const chen_imgFile = document.getElementById('chen_ai-img-file');
  const chen_imgPreviewBox = document.getElementById('chen_ai-img-preview-box');
  const chen_imgPreview = document.getElementById('chen_ai-img-preview');
  const chen_question = document.getElementById('chen_ai-question');
  const chen_visionBtn = document.getElementById('chen_ai-vision-btn');
  const chen_chips = document.getElementById('chen_ai-chips');
  const chen_imgStatus = document.getElementById('chen_ai-img-status');
  const chen_imgAnswer = document.getElementById('chen_ai-img-answer');

  const chen_recBtn = document.getElementById('chen_ai-rec-btn');
  const chen_recLabel = document.getElementById('chen_ai-rec-label');
  const chen_recTime = document.getElementById('chen_ai-rec-time');
  const chen_recAudio = document.getElementById('chen_ai-rec-audio');
  const chen_audioStatus = document.getElementById('chen_ai-audio-status');
  const chen_audioAnswer = document.getElementById('chen_ai-audio-answer');

  let chen_selectedImage = null;

  // 录音状态
  let chen_mediaRecorder = null;
  let chen_mediaStream = null;
  let chen_audioChunks = [];
  let chen_recordTimer = null;
  let chen_recordSeconds = 0;
  let chen_isRecording = false;

  function chen_setStatus(chen_el, chen_text, chen_type) {
    chen_el.textContent = chen_text;
    chen_el.className = 'chen_ai-status' +
      (chen_type === 'success' ? ' chen_ai-status-success' : '') +
      (chen_type === 'error' ? ' chen_ai-status-error' : '');
  }

  // 绑定拖拽与点击
  function chen_bindDrop(chen_drop, chen_onFile) {
    chen_drop.addEventListener('click', function () {
      chen_drop.querySelector('input').click();
    });
    chen_drop.addEventListener('dragover', function (chen_event) {
      chen_event.preventDefault();
      chen_drop.classList.add('chen_ai-drop-active');
    });
    chen_drop.addEventListener('dragleave', function () {
      chen_drop.classList.remove('chen_ai-drop-active');
    });
    chen_drop.addEventListener('drop', function (chen_event) {
      chen_event.preventDefault();
      chen_drop.classList.remove('chen_ai-drop-active');
      if (chen_event.dataTransfer.files[0]) {
        chen_onFile(chen_event.dataTransfer.files[0]);
      }
    });
  }

  // 选择图片
  function chen_chooseImage(chen_file) {
    // 前端先校验大小，超过 10MB 直接提示，避免上传后由服务端拒绝
    if (chen_file.size > 10 * 1024 * 1024) {
      chen_selectedImage = null;
      chen_imgPreviewBox.hidden = true;
      const chen_sizeMb = (chen_file.size / 1024 / 1024).toFixed(1);
      chen_setStatus(chen_imgStatus, '图片过大（' + chen_sizeMb + 'MB），请选择 10MB 以内的图片', 'error');
      console.error('【图像识别】图片超过 10MB，已取消选择：', chen_file.name, chen_file.size + ' 字节');
      return;
    }

    chen_selectedImage = chen_file;
    chen_imgPreview.src = URL.createObjectURL(chen_file);
    chen_imgPreviewBox.hidden = false;
    chen_setStatus(chen_imgStatus, '已选择图片《' + chen_file.name + '》，可输入问题后点击“开始识别”。', '');
    console.log('【图像识别】已选择图片：', chen_file.name, chen_file.size + ' 字节');
  }

  // 图像识别
  function chen_runVision() {
    if (!chen_selectedImage) {
      chen_setStatus(chen_imgStatus, '请先选择一张图片', 'error');
      return;
    }

    const chen_form = new FormData();
    chen_form.append('chen_file', chen_selectedImage);
    chen_form.append('chen_question', chen_question.value.trim());

    chen_visionBtn.disabled = true;
    chen_visionBtn.textContent = '识别中';
    chen_setStatus(chen_imgStatus, '正在上传图片并调用视觉大模型识别…', '');
    chen_imgAnswer.hidden = true;

    fetch(chen_visionUrl, { method: 'POST', body: chen_form })
      .then(function (chen_res) {
        return chen_res.json();
      })
      .then(function (chen_result) {
        console.log('【图像识别】接口地址：' + chen_visionUrl);
        console.log('【图像识别】发送给大模型的提问：', chen_result.data ? chen_result.data.chen_question : chen_question.value);
        console.log('【图像识别】大模型返回的数据：', chen_result);

        if (chen_result.code !== 0) {
          chen_setStatus(chen_imgStatus, '识别失败：' + chen_result.msg, 'error');
          console.error('【图像识别】识别失败：', chen_result.msg);
          return;
        }

        chen_setStatus(chen_imgStatus, '识别完成，模型：' + chen_result.data.chen_model, 'success');
        chen_imgAnswer.hidden = false;
        // 模型输出先转义再按 Markdown 渲染，避免返回内容里的标签被当作页面元素执行
        chen_imgAnswer.innerHTML = window.chen_renderMarkdown(chen_result.data.chen_answer) +
          '<p class="chen_ai-answer-meta">模型：' + chen_result.data.chen_model +
          (chen_result.data.chen_usage && chen_result.data.chen_usage.total_tokens
            ? ' · tokens：' + chen_result.data.chen_usage.total_tokens
            : '') +
          '</p>';
      })
      .catch(function (chen_err) {
        chen_setStatus(chen_imgStatus, '请求失败：' + chen_err.message, 'error');
        console.error('【图像识别】请求失败：', chen_err);
      })
      .finally(function () {
        chen_visionBtn.disabled = false;
        chen_visionBtn.textContent = '开始识别';
      });
  }

  // 录音计时
  function chen_startTimer() {
    chen_recordSeconds = 0;
    chen_recTime.textContent = '00:00';
    chen_recordTimer = setInterval(function () {
      chen_recordSeconds += 1;
      const chen_mm = String(Math.floor(chen_recordSeconds / 60)).padStart(2, '0');
      const chen_ss = String(chen_recordSeconds % 60).padStart(2, '0');
      chen_recTime.textContent = chen_mm + ':' + chen_ss;

      if (chen_recordSeconds >= chen_maxRecordSeconds) {
        chen_recLabel.textContent = '识别中';
        chen_stopRecording();
      }
    }, 1000);
  }

  function chen_stopTimer() {
    if (chen_recordTimer) {
      clearInterval(chen_recordTimer);
      chen_recordTimer = null;
    }
  }

  // 选择浏览器支持的录音格式
  function chen_pickMimeType() {
    const chen_types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    for (const chen_type of chen_types) {
      if (window.MediaRecorder && MediaRecorder.isTypeSupported(chen_type)) {
        return chen_type;
      }
    }
    return '';
  }

  // 开始录音
  function chen_startRecording() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      chen_setStatus(chen_audioStatus, '当前浏览器不支持录音，请使用 Chrome 或 Edge', 'error');
      return;
    }

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(function (chen_stream) {
        chen_mediaStream = chen_stream;
        chen_audioChunks = [];

        const chen_mime = chen_pickMimeType();
        chen_mediaRecorder = chen_mime
          ? new MediaRecorder(chen_stream, { mimeType: chen_mime })
          : new MediaRecorder(chen_stream);

        chen_mediaRecorder.ondataavailable = function (chen_event) {
          if (chen_event.data && chen_event.data.size > 0) {
            chen_audioChunks.push(chen_event.data);
          }
        };

        chen_mediaRecorder.onstop = function () {
          const chen_type = chen_mediaRecorder.mimeType || 'audio/webm';
          const chen_blob = new Blob(chen_audioChunks, { type: chen_type });
          chen_releaseStream();
          chen_uploadRecording(chen_blob);
        };

        chen_mediaRecorder.start();
        chen_isRecording = true;
        chen_recBtn.classList.add('chen_ai-recording');
        chen_recLabel.textContent = '结束录音';
        chen_setStatus(chen_audioStatus, '正在录音，请对着麦克风说话…', '');
        chen_startTimer();
        console.log('【语音识别】开始录音，格式：' + (chen_mediaRecorder.mimeType || 'audio/webm'));
      })
      .catch(function (chen_err) {
        chen_setStatus(chen_audioStatus, '无法访问麦克风：' + chen_err.message + '（请允许浏览器使用麦克风）', 'error');
        console.error('【语音识别】麦克风访问失败：', chen_err);
      });
  }

  // 结束录音
  function chen_stopRecording() {
    if (!chen_mediaRecorder || !chen_isRecording) {
      return;
    }
    chen_isRecording = false;
    chen_stopTimer();
    chen_recBtn.classList.remove('chen_ai-recording');
    chen_recLabel.textContent = '开始录音';
    chen_mediaRecorder.stop();
    console.log('【语音识别】录音结束，时长约 ' + chen_recordSeconds + ' 秒');
  }

  // 释放麦克风
  function chen_releaseStream() {
    if (chen_mediaStream) {
      chen_mediaStream.getTracks().forEach(function (chen_track) {
        chen_track.stop();
      });
      chen_mediaStream = null;
    }
  }

  // 把录音转成 16 位单声道 WAV，保证语音识别接口兼容
  function chen_encodeWav(chen_audioBuffer) {
    const chen_channels = chen_audioBuffer.numberOfChannels;
    const chen_sampleRate = chen_audioBuffer.sampleRate;
    const chen_length = chen_audioBuffer.length;
    const chen_mono = new Float32Array(chen_length);

    for (let chen_c = 0; chen_c < chen_channels; chen_c++) {
      const chen_data = chen_audioBuffer.getChannelData(chen_c);
      for (let chen_i = 0; chen_i < chen_length; chen_i++) {
        chen_mono[chen_i] += chen_data[chen_i] / chen_channels;
      }
    }

    const chen_view = new DataView(new ArrayBuffer(44 + chen_length * 2));
    const chen_writeText = function (chen_offset, chen_text) {
      for (let chen_i = 0; chen_i < chen_text.length; chen_i++) {
        chen_view.setUint8(chen_offset + chen_i, chen_text.charCodeAt(chen_i));
      }
    };

    chen_writeText(0, 'RIFF');
    chen_view.setUint32(4, 36 + chen_length * 2, true);
    chen_writeText(8, 'WAVE');
    chen_writeText(12, 'fmt ');
    chen_view.setUint32(16, 16, true);
    chen_view.setUint16(20, 1, true);
    chen_view.setUint16(22, 1, true);
    chen_view.setUint32(24, chen_sampleRate, true);
    chen_view.setUint32(28, chen_sampleRate * 2, true);
    chen_view.setUint16(32, 2, true);
    chen_view.setUint16(34, 16, true);
    chen_writeText(36, 'data');
    chen_view.setUint32(40, chen_length * 2, true);

    let chen_offset = 44;
    for (let chen_i = 0; chen_i < chen_length; chen_i++) {
      const chen_sample = Math.max(-1, Math.min(1, chen_mono[chen_i]));
      chen_view.setInt16(chen_offset, chen_sample < 0 ? chen_sample * 0x8000 : chen_sample * 0x7fff, true);
      chen_offset += 2;
    }

    return new Blob([chen_view.buffer], { type: 'audio/wav' });
  }

  // 将录音 Blob 解码后转为 WAV
  function chen_blobToWav(chen_blob) {
    return chen_blob.arrayBuffer()
      .then(function (chen_buffer) {
        const chen_AudioCtx = window.AudioContext || window.webkitAudioContext;
        const chen_ctx = new chen_AudioCtx();
        return chen_ctx.decodeAudioData(chen_buffer).then(function (chen_audioBuffer) {
          const chen_wav = chen_encodeWav(chen_audioBuffer);
          chen_ctx.close();
          return chen_wav;
        });
      });
  }

  // 上传录音并识别
  function chen_uploadRecording(chen_blob) {
    if (!chen_blob || chen_blob.size === 0) {
      chen_setStatus(chen_audioStatus, '未录制到音频数据，请重新录音', 'error');
      return;
    }

    chen_recAudio.src = URL.createObjectURL(chen_blob);
    chen_recAudio.hidden = false;

    chen_recBtn.disabled = true;
    chen_recLabel.textContent = '识别中';
    chen_setStatus(chen_audioStatus, '录音已结束，正在上传并转写…', '');
    chen_audioAnswer.hidden = true;

    // 优先转为 WAV 上传，转换失败则使用原始录音
    chen_blobToWav(chen_blob)
      .catch(function (chen_err) {
        console.warn('【语音识别】录音转 WAV 失败，改用原始格式上传：', chen_err);
        return chen_blob;
      })
      .then(function (chen_uploadBlob) {
        const chen_isWav = chen_uploadBlob.type === 'audio/wav';
        const chen_ext = chen_isWav ? '.wav' : (chen_uploadBlob.type.indexOf('mp4') !== -1 ? '.mp4' : '.webm');
        const chen_fileName = 'chen_record_' + Date.now() + chen_ext;
        const chen_file = new File([chen_uploadBlob], chen_fileName, { type: chen_uploadBlob.type });

        const chen_form = new FormData();
        chen_form.append('chen_file', chen_file);

        return fetch(chen_asrUrl, { method: 'POST', body: chen_form })
          .then(function (chen_res) {
            return chen_res.json();
          })
          .then(function (chen_result) {
            console.log('【语音识别】接口地址：' + chen_asrUrl);
            console.log('【语音识别】上传的录音文件：', chen_fileName, chen_uploadBlob.size + ' 字节');
            console.log('【语音识别】大模型返回的数据：', chen_result);

            if (chen_result.code !== 0) {
              chen_setStatus(chen_audioStatus, '识别失败：' + chen_result.msg, 'error');
              console.error('【语音识别】识别失败：', chen_result.msg);
              return;
            }

            if (!chen_result.data.chen_text) {
              chen_setStatus(chen_audioStatus, '识别完成，但未检测到有效语音内容，请靠近麦克风重新录制', 'error');
              return;
            }

            chen_setStatus(chen_audioStatus, '转写完成，模型：' + chen_result.data.chen_model, 'success');
            chen_audioAnswer.hidden = false;
            // 转写文字同样先转义再渲染，防止语音内容中的标签被执行
            chen_audioAnswer.innerHTML = window.chen_renderMarkdown(chen_result.data.chen_text) +
              '<p class="chen_ai-answer-meta">模型：' + chen_result.data.chen_model +
              ' · 录音时长：' + chen_recordSeconds + ' 秒' +
              (chen_result.data.chen_duration ? ' · 音频时长：' + chen_result.data.chen_duration + ' 秒' : '') +
              '</p>';
          });
      })
      .catch(function (chen_err) {
        chen_setStatus(chen_audioStatus, '请求失败：' + chen_err.message, 'error');
        console.error('【语音识别】请求失败：', chen_err);
      })
      .finally(function () {
        chen_recBtn.disabled = false;
        chen_recLabel.textContent = '开始录音';
      });
  }

  // 录音按钮：开始 / 结束
  chen_recBtn.addEventListener('click', function () {
    if (chen_isRecording) {
      chen_stopRecording();
    } else {
      chen_startRecording();
    }
  });

  // 事件绑定
  chen_bindDrop(chen_imgDrop, chen_chooseImage);

  chen_imgFile.addEventListener('change', function () {
    if (chen_imgFile.files[0]) {
      chen_chooseImage(chen_imgFile.files[0]);
    }
  });

  chen_visionBtn.addEventListener('click', chen_runVision);

  chen_chips.addEventListener('click', function (chen_event) {
    if (chen_event.target.classList.contains('chen_ai-chip')) {
      chen_question.value = chen_event.target.textContent;
      chen_question.focus();
    }
  });
})();
