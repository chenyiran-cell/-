# 接口文档（追加记录，禁止覆盖）

> 姓名：陈依然 | 学号：24001010703 | 大模型：DeepSeek-V4-Flash
> 服务地址：http://localhost:8703　统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`

---

## 1. 获取全部天气数据

- 接口路径：`/api/weather/all`
- HTTP 方法：GET
- 请求参数：无（示例：`http://localhost:8703/api/weather/all`）
- 响应格式（JSON 示例）：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "chenCurrent": {
      "chen_id": 1,
      "chen_city": "大连",
      "chen_temp": 24,
      "chen_cond": "晴",
      "chen_aqi": "空气优",
      "chen_humidity": 55,
      "chen_wind": "东南风 3 级",
      "chen_tip": "今日紫外线较强，出门注意防晒。",
      "chen_update_time": "2026-11-09T00:00:00.000Z"
    },
    "chenHourly": [{ "chen_id": 1, "chen_city": "大连", "chen_hour_label": "现在", "chen_temp": 24, "chen_cond": "晴", "chen_sort": 1 }],
    "chenForecast": [{ "chen_id": 1, "chen_city": "大连", "chen_day_label": "明天", "chen_cond": "晴", "chen_temp_low": 22, "chen_temp_high": 26, "chen_icon": "weather_sunny.jpg", "chen_sort": 1 }],
    "chenHot": [{ "chen_id": 1, "chen_title": "南方多地迎来降温", "chen_heat": "128万", "chen_likes": "12万", "chen_comments": "8600", "chen_image": "weather_sunny.jpg", "chen_sort": 1 }]
  }
}
```

- 修改时间：2026-11-09 15:45

---

## 2. 获取实时天气

- 接口路径：`/api/weather/current`
- HTTP 方法：GET
- 请求参数：无（示例：`http://localhost:8703/api/weather/current`）
- 响应格式（JSON 示例）：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "chen_id": 1,
    "chen_city": "大连",
    "chen_temp": 24,
    "chen_cond": "晴",
    "chen_aqi": "空气优",
    "chen_humidity": 55,
    "chen_wind": "东南风 3 级",
    "chen_tip": "今日紫外线较强，出门注意防晒。",
    "chen_update_time": "2026-11-09T00:00:00.000Z"
  }
}
```

- 修改时间：2026-11-09 15:45

---

## 3. 获取逐小时预报

- 接口路径：`/api/weather/hourly`
- HTTP 方法：GET
- 请求参数：无（示例：`http://localhost:8703/api/weather/hourly`）
- 响应格式（JSON 示例）：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": [
    { "chen_id": 1, "chen_city": "大连", "chen_hour_label": "现在", "chen_temp": 24, "chen_cond": "晴", "chen_sort": 1 }
  ]
}
```

- 修改时间：2026-11-09 15:45

---

## 4. 获取未来几天预报

- 接口路径：`/api/weather/forecast`
- HTTP 方法：GET
- 请求参数：无（示例：`http://localhost:8703/api/weather/forecast`）
- 响应格式（JSON 示例）：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": [
    { "chen_id": 1, "chen_city": "大连", "chen_day_label": "明天", "chen_cond": "晴", "chen_temp_low": 22, "chen_temp_high": 26, "chen_icon": "weather_sunny.jpg", "chen_sort": 1 }
  ]
}
```

- 修改时间：2026-11-09 15:45

---

## 5. 获取天气热榜

- 接口路径：`/api/weather/hot`
- HTTP 方法：GET
- 请求参数：无（示例：`http://localhost:8703/api/weather/hot`）
- 响应格式（JSON 示例）：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": [
    { "chen_id": 1, "chen_title": "南方多地迎来降温", "chen_heat": "128万", "chen_likes": "12万", "chen_comments": "8600", "chen_image": "weather_sunny.jpg", "chen_sort": 1 }
  ]
}
```

- 修改时间：2026-11-09 15:45

---

## 6. 测试数据库连接

- 接口路径：`/api/db/test`
- HTTP 方法：POST
- 请求参数（JSON 示例）：

```json
{ "chen_username": "root", "chen_password": "root", "chen_host": "127.0.0.1" }
```

- 响应格式（成功示例）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "chen_user": "root",
    "chen_host": "127.0.0.1",
    "chen_version": "5.7.26",
    "chen_databases": ["chen_dalian_weather", "information_schema", "mysql", "performance_schema", "sys"]
  }
}
```

- 响应格式（失败示例）：

```json
{ "code": 500, "msg": "数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)", "data": null }
```

- 修改时间：2026-11-09 15:45

---

## 7. 获取图文列表

- 接口路径：`/api/article/list`
- HTTP 方法：GET
- 请求参数：无（示例：`http://localhost:8703/api/article/list`）
- 响应格式（JSON 示例）：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": [
    {
      "chen_id": 1,
      "chen_title": "清晨的星海广场，海风带着凉意",
      "chen_summary": "今日大连晴，清晨六点的星海广场海面平静，气温 18℃，适合晨跑与观海。",
      "chen_content": "清晨六点的大连星海广场，海面泛着淡金色的光……",
      "chen_image": "chen_article_1.jpg",
      "chen_author": "陈依然",
      "chen_views": 1520,
      "chen_likes": 236,
      "chen_publish_time": "2026-11-09T07:30:00.000Z",
      "chen_sort": 1
    }
  ]
}
```

- 修改时间：2026-11-09 16:50

---

## 8. 获取图文详情

- 接口路径：`/api/article/detail/:chenId`
- HTTP 方法：GET
- 请求参数：路径参数 `chenId` 为图文编号（示例：`http://localhost:8703/api/article/detail/1`）
- 响应格式（JSON 示例）：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "chen_id": 1,
    "chen_title": "清晨的星海广场，海风带着凉意",
    "chen_summary": "今日大连晴，清晨六点的星海广场海面平静，气温 18℃，适合晨跑与观海。",
    "chen_content": "清晨六点的大连星海广场，海面泛着淡金色的光……",
    "chen_image": "chen_article_1.jpg",
    "chen_author": "陈依然",
    "chen_views": 1520,
    "chen_likes": 236,
    "chen_publish_time": "2026-11-09T07:30:00.000Z",
    "chen_sort": 1
  }
}
```

- 响应格式（失败示例）：`{ "code": 404, "msg": "图文不存在", "data": null }`
- 修改时间：2026-11-09 16:50

---

## 9. AI 聊天（代理 SiliconFlow 大模型）

- 接口路径：`/api/chat/send`
- HTTP 方法：POST
- 请求参数（JSON 示例）：

```json
{
  "chen_messages": [
    { "role": "system", "content": "你是一个有用的助手，请使用简体中文简洁地回答用户问题。" },
    { "role": "user", "content": "你好，请介绍一下你自己" }
  ]
}
```

- 响应格式（成功示例）：

```json
{
  "code": 0,
  "msg": "对话成功",
  "data": {
    "chen_reply": "你好！我是 AI 聊天助手……",
    "chen_model": "deepseek-ai/DeepSeek-V4-Flash",
    "chen_usage": { "prompt_tokens": 32, "completion_tokens": 58, "total_tokens": 90 }
  }
}
```

- 响应格式（失败示例）：

```json
{ "code": 500, "msg": "大模型接口调用失败：HTTP 401", "data": null }
```

- 说明：API 密钥存放于 `backend/.env` 的 `SILICONFLOW_API_KEY`，由后端代理调用，前端不接触密钥
- 修改时间：2026-11-12 10:20

---

## 10. AI 聊天（修改：支持历史摘要）

- 接口路径：`/api/chat/send`
- HTTP 方法：POST
- 请求参数（JSON 示例）：

```json
{
  "chen_summary": "陈依然，大连读书，喜欢海边和雪景。",
  "chen_messages": [
    { "role": "user", "content": "你还记得我叫什么吗？" },
    { "role": "assistant", "content": "记得，你叫陈依然。" },
    { "role": "user", "content": "我下周想去哪玩？" }
  ]
}
```

- 响应格式：`{ "code": 0, "msg": "对话成功", "data": { "chen_reply": "...", "chen_model": "...", "chen_usage": {...} } }`
- 说明：`chen_summary` 为可选的早期对话摘要，后端会作为系统消息拼接在大模型上下文最前面
- 修改时间：2026-11-12 11:05

---

## 11. 压缩历史聊天记录

- 接口路径：`/api/chat/compress`
- HTTP 方法：POST
- 请求参数（JSON 示例）：

```json
{
  "chen_summary": "此前对话摘要（首次压缩可为空）",
  "chen_messages": [
    { "role": "user", "content": "我叫陈依然，在大连读书" },
    { "role": "assistant", "content": "你好陈依然，大连是个好地方" }
  ]
}
```

- 响应格式（成功示例）：

```json
{
  "code": 0,
  "msg": "历史记录压缩成功",
  "data": {
    "chen_summary": "陈依然，大连读书，喜欢海边和雪景。",
    "chen_compressed_count": 4
  }
}
```

- 响应格式（失败示例）：`{ "code": 500, "msg": "大模型接口调用失败：HTTP 401", "data": null }`
- 说明：前端聊天记录超过 12 条时自动调用，把较早的对话合并进摘要，仅保留最近 6 条原文
- 修改时间：2026-11-12 11:05

---

## 12. 知识库文件上传解析

- 接口路径：`/api/kb/upload`
- HTTP 方法：POST
- 请求参数：`multipart/form-data`，字段名 `chen_file`，支持 `.pdf` / `.txt` / `.md`，单文件不超过 10MB

```bash
curl -X POST "http://localhost:8703/api/kb/upload" -F "chen_file=@C:\Windows\Temp\chen_kb_test.txt"
```

- 响应格式（成功示例）：

```json
{
  "code": 0,
  "msg": "文件上传并解析成功",
  "data": {
    "chen_id": 9,
    "chen_file_name": "chen_kb_test.txt",
    "chen_file_type": "txt",
    "chen_file_size": 560,
    "chen_chunk_count": 1
  }
}
```

- 响应格式（失败示例）：`{ "code": 400, "msg": "仅支持上传 PDF、TXT、MD 文件", "data": null }`
- 修改时间：2026-11-12 11:40

---

## 13. 知识库文件列表

- 接口路径：`/api/kb/files`
- HTTP 方法：GET
- 请求参数：无（示例：`http://localhost:8703/api/kb/files`）
- 响应格式（JSON 示例）：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": [
    {
      "chen_id": 9,
      "chen_file_name": "chen_kb_test.txt",
      "chen_file_type": "txt",
      "chen_file_size": 560,
      "chen_saved_name": "chen_1762920000000_ab12cd.txt",
      "chen_chunk_count": 1,
      "chen_status": "success",
      "chen_upload_time": "2026-11-12T03:40:00.000Z"
    }
  ]
}
```

- 修改时间：2026-11-12 11:40

---

## 14. 知识库问答（专属客服）

- 接口路径：`/api/kb/ask`
- HTTP 方法：POST
- 请求参数（JSON 示例）：

```json
{ "chen_question": "会员怎么收费？可以退款吗？" }
```

- 响应格式（成功示例）：

```json
{
  "code": 0,
  "msg": "回答成功",
  "data": {
    "chen_answer": "您好！关于会员收费和退款问题……",
    "chen_sources": [
      { "chen_file_name": "会员与计费说明.txt", "chen_chunk_index": 1, "chen_preview": "会员与计费说明：免费用户可查看实时天气……" }
    ]
  }
}
```

- 说明：后端先按关键词从 `chen_kb_chunk` 中检索最相关的 4 个片段，再交给大模型基于资料作答并返回引用来源；无匹配时返回提示文案
- 修改时间：2026-11-12 11:40

---

## 15. 商业评论情感分类（上传 Excel + 大模型分类）

- 接口路径：`/api/review/analyze`
- HTTP 方法：POST
- 请求参数：`multipart/form-data`，字段名 `chen_file`，支持 `.xlsx` / `.xls`，单文件不超过 10MB，最多分析 60 条评论

```bash
curl -X POST "http://localhost:8703/api/review/analyze" -F "chen_file=@d:\my_web\chen\frontend\files\chen_reviews_1.xlsx"
```

- 响应格式（成功示例，节选）：

```json
{
  "code": 0,
  "msg": "评论情感分析完成",
  "data": {
    "chen_file_name": "chen_reviews_1.xlsx",
    "chen_total": 20,
    "chen_counts": { "chen_good": 9, "chen_mid": 7, "chen_bad": 4 },
    "chen_items": [
      { "chen_index": 1, "chen_content": "菜品非常新鲜……", "chen_sentiment": "好评" }
    ],
    "chen_selected": [
      { "chen_sentiment": "好评", "chen_index": 1, "chen_content": "菜品非常新鲜……" }
    ],
    "chen_llm_logs": [
      {
        "chen_request": [
          { "role": "system", "content": "你是商业评论情感分类助手……" },
          { "role": "user", "content": "请对以下评论逐条分类……" }
        ],
        "chen_response": "[{\"index\":1,\"sentiment\":\"好评\"}]"
      }
    ]
  }
}
```

- 说明：后端读取 Excel（自动取每行最长文本列作为评论，跳过表头），按每批 10 条调用大模型，仅解析 JSON 数组；`chen_llm_logs` 返回发送给大模型的请求与大模型原始响应，前端在控制台完整输出
- 修改时间：2026-11-16 10:10

---

## 16. AI 图像识别（视觉大模型）

- 接口路径：`/api/ai/vision`
- HTTP 方法：POST
- 请求参数：`multipart/form-data`，字段 `chen_file`（图片，JPG/PNG/WEBP/BMP，≤10MB），可选字段 `chen_question`（提问文本）

```bash
curl -X POST "http://localhost:8703/api/ai/vision" -F "chen_file=@d:\my_web\chen\frontend\images\chen_article_1.jpg" -F "chen_question=请用一句话描述这张图片。"
```

- 响应格式（成功示例，节选）：

```json
{
  "code": 0,
  "msg": "图像识别完成",
  "data": {
    "chen_file_name": "chen_article_1.jpg",
    "chen_question": "请用一句话描述这张图片。",
    "chen_answer": "在碧海蓝天的映衬下，两座雕刻精美的石柱矗立于宽阔的圆形广场中央……",
    "chen_model": "Qwen/Qwen3-VL-32B-Instruct",
    "chen_usage": { "prompt_tokens": 1200, "completion_tokens": 86, "total_tokens": 1286 }
  }
}
```

- 说明：后端把图片转 base64（data URL）后调用 SiliconFlow 多模态对话接口；模型由 `backend/.env` 的 `VISION_MODEL` 配置（默认 `Qwen/Qwen3-VL-32B-Instruct`）；识别完成后删除临时文件
- 修改时间：2026-11-16 16:20

---

## 17. AI 语音识别（音频转文字）

- 接口路径：`/api/ai/asr`
- HTTP 方法：POST
- 请求参数：`multipart/form-data`，字段 `chen_file`（音频，MP3/WAV/M4A/WEBM/OGG/FLAC，≤20MB）

```bash
curl -X POST "http://localhost:8703/api/ai/asr" -F "chen_file=@C:\Windows\Temp\chen_asr_test.wav"
```

- 响应格式（成功示例）：

```json
{
  "code": 0,
  "msg": "语音识别完成",
  "data": {
    "chen_file_name": "chen_asr_test.wav",
    "chen_text": "今天大连天气晴朗，气温24度，适合去海边散步。",
    "chen_language": "",
    "chen_duration": 7,
    "chen_model": "FunAudioLLM/SenseVoiceSmall"
  }
}
```

- 说明：后端以 FormData 转发到 SiliconFlow `/v1/audio/transcriptions`，模型由 `backend/.env` 的 `ASR_MODEL` 配置（默认 `FunAudioLLM/SenseVoiceSmall`）
- 修改时间：2026-11-16 16:20

---

## 18. AI 语音识别（修改：改为现场录音识别）

- 接口路径：`/api/ai/asr`（接口本身未变，调用方由“上传音频”改为“浏览器录音后上传”）
- HTTP 方法：POST
- 请求参数：`multipart/form-data`，字段 `chen_file`（浏览器录制的音频，前端统一转为 16 位单声道 WAV 后上传）
- 前端流程：`getUserMedia({audio:true})` → `MediaRecorder`（优先 `audio/webm;codecs=opus`）→ 停止后用 Web Audio 解码并编码为 WAV → `POST /api/ai/asr` → 展示转写结果与录音回放
- 响应格式：与第 17 节一致，`data.chen_text` 为识别文本
- 边界处理：麦克风被拒绝、60 秒自动停止、无有效语音、转换失败回退原始格式上传
- 修改时间：2026-11-16 17:05

---

## 19. 用户注册

- 接口路径：`/api/user/register`
- HTTP 方法：POST
- 请求参数（JSON）：

```json
{ "chen_username": "chen_newuser", "chen_password": "abc123456", "chen_confirm": "abc123456" }
```

- 响应格式（成功示例）：

```json
{ "code": 0, "msg": "注册成功，请使用新账号登录", "data": { "chen_id": 10, "chen_username": "chen_newuser" } }
```

- 失败示例：`{ "code": 400, "msg": "该账号已被使用，请更换", "data": null }`
- 说明：账号 3-20 位字母/数字/下划线，密码≥6 位且两次一致；密码以 SHA-256 摘要存入 `chen_user`，注册后长期有效
- 修改时间：2026-11-19 15:54

---

## 20. 用户登录（可选加密）

- 接口路径：`/api/user/login`
- HTTP 方法：POST
- 请求参数（JSON，加密模式）：

```json
{ "chen_username": "chen_newuser", "chen_password": "<64位SHA-256摘要>", "chen_encrypted": true }
```

- 请求参数（JSON，非加密模式）：

```json
{ "chen_username": "chen_newuser", "chen_password": "abc123456", "chen_encrypted": false }
```

- 响应格式（成功示例）：

```json
{ "code": 0, "msg": "登录成功", "data": { "chen_id": 10, "chen_username": "chen_newuser", "chen_role": "user", "chen_encrypted": true } }
```

- 失败示例：`{ "code": 400, "msg": "账号或密码错误", "data": null }`；`{ "code": 403, "msg": "该账号已被注销，无法登录", "data": null }`
- 修改时间：2026-11-19 15:54

---

## 21. 管理员登录

- 接口路径：`/api/admin/login`
- HTTP 方法：POST
- 请求参数（JSON）：

```json
{ "chen_username": "24001010703", "chen_password": "24001010703" }
```

- 响应格式（成功示例）：

```json
{ "code": 0, "msg": "管理员登录成功", "data": { "chen_token": "e104380417a0f4e30dca457916071d9f", "chen_username": "24001010703" } }
```

- 失败示例：`{ "code": 403, "msg": "管理员账号或密码不正确", "data": null }`
- 说明：token 保存在服务端内存 Map，30 分钟有效；后续管理接口需在请求头携带 `x-chen-token`
- 修改时间：2026-11-19 15:54

---

## 22. 管理员查看全部账号

- 接口路径：`/api/admin/users`
- HTTP 方法：GET
- 请求参数：请求头 `x-chen-token: <管理员登录返回的 token>`
- 响应格式（成功示例）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": [
    { "chen_id": 1, "chen_username": "24001010703", "chen_role": "admin", "chen_status": "active", "chen_created_time": "2026-11-19T07:20:11.000Z" },
    { "chen_id": 2, "chen_username": "chen_xiaoyu", "chen_role": "user", "chen_status": "active", "chen_created_time": "2026-11-19T07:20:11.000Z" }
  ]
}
```

- 令牌失效示例：`{ "code": 401, "msg": "管理员登录已失效，请重新登录", "data": null }`
- 修改时间：2026-11-19 15:54

---

## 23. 管理员修改账号

- 接口路径：`/api/admin/users/:chenId`
- HTTP 方法：PUT
- 请求参数：请求头 `x-chen-token`；JSON 如下（字段均可选，密码留空表示不修改）

```json
{ "chen_username": "chen_ceshi01", "chen_status": "disabled", "chen_password": "newpass888" }
```

- 响应格式（成功示例）：

```json
{ "code": 0, "msg": "账号已更新（1 行受影响）", "data": { "chen_id": 10 } }
```

- 失败示例：`{ "code": 400, "msg": "该账号名已被占用", "data": null }`
- 修改时间：2026-11-19 15:54

---

## 24. 管理员注销账号

- 接口路径：`/api/admin/users/:chenId`
- HTTP 方法：DELETE
- 请求参数：请求头 `x-chen-token`
- 响应格式（成功示例）：

```json
{ "code": 0, "msg": "账号已注销：chen_ceshi01", "data": { "chen_id": 10 } }
```

- 失败示例：`{ "code": 403, "msg": "管理员账号不允许注销", "data": null }`
- 修改时间：2026-11-19 15:54

---

## 25. 获取全部天气数据（接入实时天气）

- 接口路径：`/api/weather/all`
- HTTP 方法：GET
- 请求参数：无（示例：`http://localhost:8703/api/weather/all`）
- 说明：数据来自 Open-Meteo 免费实时气象接口，超过 10 分钟自动联网刷新并写入 MySQL；天气小贴士由大模型生成
- 响应格式（JSON 示例）：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "chenCurrent": {
      "chen_id": 9,
      "chen_city": "大连",
      "chen_temp": 3,
      "chen_cond": "阴",
      "chen_aqi": "空气良",
      "chen_humidity": 40,
      "chen_wind": "北风 3 级",
      "chen_tip": "天冷风大，穿厚外套并注意防风保暖。",
      "chen_update_time": "2026-11-19T08:31:17.000Z"
    },
    "chenHourly": [{ "chen_id": 1, "chen_city": "大连", "chen_hour_label": "现在", "chen_temp": 3, "chen_cond": "阴", "chen_sort": 1 }],
    "chenForecast": [{ "chen_id": 1, "chen_city": "大连", "chen_day_label": "今天", "chen_cond": "阴", "chen_temp_low": 0, "chen_temp_high": 5, "chen_icon": "weather_sunset.jpg", "chen_sort": 1 }],
    "chenHot": [{ "chen_id": 1, "chen_title": "南方多地迎来降温", "chen_heat": "128万", "chen_likes": "12万", "chen_comments": "8600", "chen_image": "weather_sunny.jpg", "chen_sort": 1 }],
    "chenMeta": {
      "chen_source": "Open-Meteo 实时接口 + AI 小贴士",
      "chen_refreshed": true,
      "chen_update_time": "2026-11-19T08:31:17.094Z",
      "chen_auto_ttl": "10 分钟"
    }
  }
}
```

- 修改时间：2026-11-19 16:31

---

## 26. 强制刷新实时天气

- 接口路径：`/api/weather/refresh`
- HTTP 方法：GET / POST
- 请求参数：无（示例：`curl -X POST http://localhost:8703/api/weather/refresh`）
- 说明：忽略 10 分钟缓存，立即请求 Open-Meteo、调用大模型生成小贴士并写入数据库，返回结构与 `/api/weather/all` 相同
- 响应格式（成功示例）：

```json
{ "code": 0, "msg": "实时天气已刷新", "data": { "chenCurrent": { "chen_temp": 3, "chen_cond": "阴" }, "chenMeta": { "chen_source": "Open-Meteo 实时接口 + AI 小贴士", "chen_refreshed": true } } }
```

- 失败示例：`{ "code": 500, "msg": "实时天气刷新失败：HTTP 502", "data": null }`
- 修改时间：2026-11-19 16:31

---

## 27. 图文列表（搜索 + 账号偏好排序）

- 接口路径：`/api/article/list`
- HTTP 方法：GET
- 请求参数（URL 查询，均可选）：
  - `chen_keyword`：搜索关键字，匹配标题、摘要、正文、作者
  - `chen_username`：当前登录账号，用于返回是否点赞并按点赞偏好排序
  - 示例：`/api/article/list?chen_keyword=雪&chen_username=chen_xiaoyu`
- 响应格式（JSON 示例）：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": [
    {
      "chen_id": 10,
      "chen_title": "星海海边风大浪急，看景别近水",
      "chen_summary": "今日大连阴，海边阵风明显，观景请远离礁石。",
      "chen_content": "星海广场附近海面风浪较大，建议在栏杆内侧观景……",
      "chen_image": "weather_snow2.jpg",
      "chen_author": "潮汐客",
      "chen_views": 0,
      "chen_likes": 0,
      "chen_publish_time": "2026-11-19T08:33:02.000Z",
      "chen_sort": 10,
      "chen_ai": 1,
      "chen_liked": false,
      "chen_score": 22
    }
  ]
}
```

- 说明：`chen_score` 为根据当前账号已点赞图文的兴趣词计算出的匹配分，分值高的排在前面
- 修改时间：2026-11-19 16:31

---

## 28. 图文点赞 / 取消点赞

- 接口路径：`/api/article/like`
- HTTP 方法：POST
- 请求参数（JSON）：

```json
{ "chen_article_id": 8, "chen_username": "chen_xiaoyu" }
```

- 响应格式（成功示例）：

```json
{ "code": 0, "msg": "点赞成功", "data": { "chen_article_id": 8, "chen_username": "chen_xiaoyu", "chen_liked": true, "chen_likes": 269 } }
```

- 失败示例：`{ "code": 400, "msg": "请先登录后再点赞", "data": null }`
- 说明：同一账号重复调用即取消点赞；点赞记录写入 `chen_article_like`，并同步更新 `chen_article.chen_likes`
- 修改时间：2026-11-19 16:31

---

## 29. AI 生成最新图文

- 接口路径：`/api/article/generate`
- HTTP 方法：POST
- 请求参数（JSON，`chen_username` 可选）：

```json
{ "chen_username": "chen_xiaoyu" }
```

- 说明：先确保天气数据为实时数据，再把真实天气交给大模型生成 3 篇图文，配图按天气类型从本地图库匹配，写入 `chen_article`（`chen_ai=1`）
- 响应格式（成功示例）：

```json
{
  "code": 0,
  "msg": "已生成 3 篇 AI 图文",
  "data": {
    "chen_count": 3,
    "chen_articles": [
      { "chen_id": 9, "chen_title": "雪中出行早高峰，稳字当头", "chen_image": "weather_snow1.jpg", "chen_author": "海风君", "chen_ai": 1 }
    ]
  }
}
```

- 失败示例：`{ "code": 500, "msg": "AI 图文生成失败：大模型返回内容无法解析为图文数组，请稍后重试", "data": null }`
- 修改时间：2026-11-19 16:31

---

## 30. 管理员账号列表 / 注销（编号连续）

- 接口路径：`/api/admin/users`、`/api/admin/users/:chenId`
- HTTP 方法：GET、DELETE
- 请求参数：请求头 `x-chen-token`；删除时路径带账号编号
- 说明：每次查询列表前、删除账号后都会自动重排 `chen_user.chen_id`，使编号始终从 1 连续递增（例如删除编号 8、9 后，原编号 11 的账号刷新列表后变为 9）
- 响应格式（JSON 示例）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": [
    { "chen_id": 1, "chen_username": "24001010703", "chen_role": "admin", "chen_status": "active", "chen_create_time": "2026-11-09T02:10:00.000Z" },
    { "chen_id": 2, "chen_username": "chen_xiaoyu", "chen_role": "user", "chen_status": "active", "chen_create_time": "2026-11-09T02:12:00.000Z" }
  ]
}
```

- 删除成功示例：`{ "code": 0, "msg": "账号已注销：chen_ceshi01", "data": { "chen_id": 10 } }`
- 修改时间：2026-11-19 16:46

---

## 31. 知识库接口（按账号隔离）

- 接口路径与 HTTP 方法：
  - `POST /api/kb/upload`（multipart/form-data）
  - `GET /api/kb/files`
  - `POST /api/kb/ask`
  - `DELETE /api/kb/files/:chen_id`
- 请求参数：
  - 上传：表单字段 `chen_file`（PDF/TXT）+ `chen_username`（当前账号）
  - 列表/删除：URL 查询 `chen_username`
  - 问答：JSON `{ "chen_question": "大连冬天适合去哪些地方？", "chen_username": "chen_xiaoyu" }`
- 说明：文件记录新增 `chen_username` 归属字段，列表、检索、问答、删除均只作用于当前账号的文件，不同账号互不可见；未携带合法账号时返回 400
- 响应格式（文件列表成功示例）：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": [
    {
      "chen_id": 9,
      "chen_username": "123456",
      "chen_file_name": "chen_private_test.txt",
      "chen_file_type": "txt",
      "chen_file_size": 128,
      "chen_chunk_count": 1,
      "chen_status": "success",
      "chen_upload_time": "2026-11-19T08:44:10.000Z"
    }
  ]
}
```

- 未登录示例：`{ "code": 400, "msg": "请先登录后再查看知识库", "data": null }`
- 修改时间：2026-11-19 16:46

---

## 32. 管理员账号列表（搜索 + 分页，替代第 30 节的数据结构）

- 接口路径：`/api/admin/users`
- HTTP 方法：GET
- 请求参数：请求头 `x-chen-token`；URL 查询：
  - `chen_keyword`：账号关键字，支持只输入部分账号名（如 `chen`、`xiaoy`），服务端按 `LIKE %关键字%` 模糊匹配
  - `chen_page`：页码，从 1 开始，默认 1
  - 每页固定最多 10 个账号
  - 示例：`/api/admin/users?chen_keyword=chen&chen_page=1`
- 说明：查询前仍会自动重排账号编号，保证编号连续
- 响应格式（JSON 示例）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "chen_list": [
      { "chen_id": 1, "chen_username": "24001010703", "chen_role": "admin", "chen_status": "active", "chen_created_time": "2026-11-09T02:10:00.000Z" }
    ],
    "chen_total": 12,
    "chen_page": 1,
    "chen_page_size": 10,
    "chen_total_page": 2,
    "chen_keyword": "chen"
  }
}
```

- 修改时间：2026-11-19 16:54

---

## 33. 管理员仪表盘统计

- 接口路径：`/api/admin/stats`
- HTTP 方法：GET
- 请求参数：仅需请求头 `x-chen-token`（管理员登录返回的令牌），无 URL 查询与请求体
  - 示例请求头：`x-chen-token: 1d3365977dd361937161e6186b9ddcce`
- 说明：一次性返回后台仪表盘所需的聚合数据，包括账号总数/正常/停用/管理员数、图文总数与 AI 生成数、点赞总数、知识库文件与文本片段数、最近一次实时天气更新时间、统计时间

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "chen_user_total": 9,
    "chen_user_admin": 1,
    "chen_user_active": 8,
    "chen_user_disabled": 1,
    "chen_article_total": 14,
    "chen_article_ai": 6,
    "chen_like_total": 27,
    "chen_kb_file_total": 8,
    "chen_kb_chunk_total": 8,
    "chen_weather_update_time": "2026-11-19T08:52:41.000Z",
    "chen_server_time": "2026-11-19T09:00:36.866Z"
  }
}
```

- 令牌失效示例：`{ "code": 401, "msg": "管理员登录已失效，请重新登录", "data": null }`
- 修改时间：2026-11-19 17:02

---

## 34. AI 聊天（Supabase Edge Function）

- 接口路径：`https://mtrrbfaqtzcfndnpqknc.supabase.co/functions/v1/chen-ai-chat`
- 函数名称：`chen-ai-chat`（Deno 运行时，部署在 Supabase，不在本机 backend 目录）
- HTTP 方法：POST（另支持 OPTIONS 预检，返回 CORS 头）
- 鉴权：`verify_jwt = true`，请求头需携带 `apikey` 与 `Authorization: Bearer <anon 或 publishable key>`
- 请求参数（JSON）：

```json
{
  "chen_messages": [
    { "role": "user", "content": "你好，请介绍一下你自己" }
  ],
  "chen_summary": "（可选）较早对话的摘要",
  "chen_username": "24001010703"
}
```

  - `chen_messages`：对话历史，role 仅允许 `user` / `assistant`，取最近 20 条，单条最多 4000 字
  - `chen_summary`：可选，作为 system 消息拼接在对话前
- 说明：函数在服务端调用 SiliconFlow `POST https://api.siliconflow.cn/v1/chat/completions`，模型 `deepseek-ai/DeepSeek-V4-Flash`；优先读取环境变量 `SILICONFLOW_API_KEY`，未配置时使用内置备用密钥（密钥不下发到前端）
- 响应格式（成功示例）：

```json
{
  "code": 0,
  "msg": "成功",
  "data": {
    "chen_reply": "你好！我是你的中文 AI 助手……",
    "chen_model": "deepseek-ai/DeepSeek-V4-Flash",
    "chen_usage": { "prompt_tokens": 42, "completion_tokens": 83, "total_tokens": 125 }
  }
}
```

- 失败示例：`{ "code": 400, "msg": "消息不能为空", "data": null }`、`{ "code": 500, "msg": "大模型接口返回异常（HTTP 401）", "data": null }`
- 前端页面：`frontend/supabase-chat.html`，逻辑 `frontend/js/chen_supabase_chat.js`，通过本地 supabase-js 的 `functions.invoke('chen-ai-chat')` 调用
- 修改时间：2026-11-26 15:44

---

## 35. 个人中心：账号资料

- 接口路径：`/api/user/info`
- HTTP 方法：GET
- 请求参数（URL 查询）：`chen_username`（当前登录账号）
  - 示例：`/api/user/info?chen_username=chen_xiaoyu`
- 响应格式（成功示例）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "chen_id": 2,
    "chen_username": "chen_xiaoyu",
    "chen_role": "user",
    "chen_status": "active",
    "chen_created_time": "2026-11-19T07:20:11.000Z"
  }
}
```

- 失败示例：`{ "code": 400, "msg": "缺少账号参数", "data": null }`、`{ "code": 404, "msg": "账号不存在", "data": null }`
- 前端页面：`frontend/profile.html`，逻辑 `frontend/js/chen_profile.js`
- 修改时间：2026-12-07 15:30

---

## 36. 个人中心：修改密码

- 接口路径：`/api/user/password`
- HTTP 方法：PUT
- 请求参数（JSON）：`chen_username`、`chen_old_password`、`chen_new_password`、`chen_encrypted`
  - `chen_encrypted=true` 时，`chen_old_password` 传前端 SHA-256 摘要（与加密登录一致），`chen_new_password` 仍传明文，由服务端计算摘要入库

```json
{ "chen_username": "chen_xiaoyu", "chen_old_password": "abc123456", "chen_new_password": "abc654321", "chen_encrypted": false }
```

- 响应格式（成功示例）：

```json
{ "code": 0, "msg": "密码已修改（1 行受影响）", "data": { "chen_id": 2 } }
```

- 失败示例：`{ "code": 400, "msg": "原密码不正确", "data": null }`、`{ "code": 400, "msg": "新密码长度不能少于 6 位", "data": null }`
- 修改时间：2026-12-07 15:35

---

## 37. 个人中心：我的点赞

- 接口路径：`/api/article/liked`
- HTTP 方法：GET
- 请求参数（URL 查询）：`chen_username`
  - 示例：`/api/article/liked?chen_username=chen_xiaoyu`
- 说明：关联 `chen_article_like` 与 `chen_article`，按点赞时间倒序返回该账号点赞过的图文，供个人中心列表使用
- 响应格式（成功示例）：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": [
    {
      "chen_id": 8,
      "chen_title": "滨海路秋色正好，适合周末自驾",
      "chen_summary": "秋风起，滨海路沿线红叶进入最佳观赏期。",
      "chen_image": "chen_article_2.jpg",
      "chen_author": "海岸线",
      "chen_likes": 343,
      "chen_publish_time": "2026-11-09T02:10:00.000Z",
      "chen_like_time": "2026-11-19T09:12:00.000Z"
    }
  ]
}
```

- 失败示例：`{ "code": 400, "msg": "请先登录后查看点赞记录", "data": null }`
- 修改时间：2026-12-07 15:38

---

## 38. 后台图文管理（列表 / 新增 / 修改 / 删除）

- 接口路径与 HTTP 方法：
  - `GET /api/admin/articles`（列表，搜索 + 分页）
  - `POST /api/admin/articles`（新增）
  - `PUT /api/admin/articles/:chenId`（修改）
  - `DELETE /api/admin/articles/:chenId`（删除，同时清理该图文的点赞记录）
- 请求参数：
  - 请求头 `x-chen-token`（管理员令牌，缺失或过期返回 `code=401`）
  - 列表：`chen_keyword`（匹配标题、摘要、作者）、`chen_page`（默认 1，每页 8 条）
  - 新增 / 修改（JSON）：

```json
{
  "chen_title": "周末晴好，适合去星海广场散步",
  "chen_summary": "周六、周日大连以晴为主，最高气温 13℃。",
  "chen_content": "周末两天大连受高压控制，天气晴好……",
  "chen_image": "weather_sunset.jpg",
  "chen_author": "陈依然",
  "chen_views": 73,
  "chen_likes": 15,
  "chen_publish_time": "2026-12-07 08:10:00",
  "chen_sort": 23
}
```

- 列表响应（成功示例）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "chen_list": [
      {
        "chen_id": 15,
        "chen_title": "今日大连风力减弱，午后气温回升至 12℃",
        "chen_summary": "冷空气影响结束，今天白天大连以多云为主。",
        "chen_author": "陈依然",
        "chen_image": "weather_sunny.jpg",
        "chen_views": 86,
        "chen_likes": 12,
        "chen_publish_time": "2026-12-07T01:20:00.000Z",
        "chen_sort": 21,
        "chen_ai": 0
      }
    ],
    "chen_total": 17,
    "chen_page": 1,
    "chen_page_size": 8,
    "chen_total_page": 3,
    "chen_keyword": ""
  }
}
```

- 新增响应：`{ "code": 0, "msg": "图文已新增（编号 15）", "data": { "chen_id": 15 } }`
- 修改响应：`{ "code": 0, "msg": "图文已更新（1 行受影响）", "data": { "chen_id": 17 } }`
- 删除响应：`{ "code": 0, "msg": "图文已删除（编号 18）", "data": { "chen_id": 18 } }`
- 失败示例：`{ "code": 400, "msg": "标题需为 2-64 个字符", "data": null }`、`{ "code": 401, "msg": "管理员登录已失效，请重新登录", "data": null }`
- 修改时间：2026-12-07 15:45

---

## 39. 后台天气预报管理（列表 / 新增 / 修改 / 删除）

- 接口路径与 HTTP 方法：
  - `GET /api/admin/forecast`（列表，搜索 + 分页）
  - `POST /api/admin/forecast`（新增）
  - `PUT /api/admin/forecast/:chenId`（修改）
  - `DELETE /api/admin/forecast/:chenId`（删除）
- 请求参数：
  - 请求头 `x-chen-token`
  - 列表：`chen_keyword`（匹配天气状况、日期标签、城市）、`chen_page`（每页 8 条）
  - 新增 / 修改（JSON）：

```json
{ "chen_city": "大连", "chen_day_label": "周日", "chen_cond": "晴", "chen_temp_low": 2, "chen_temp_high": 10, "chen_icon": "weather_sunny.jpg", "chen_sort": 4 }
```

- 列表响应（成功示例）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "chen_list": [
      { "chen_id": 51, "chen_city": "大连", "chen_day_label": "今天", "chen_cond": "阴", "chen_temp_low": 9, "chen_temp_high": 13, "chen_icon": "weather_sunset.jpg", "chen_sort": 1 }
    ],
    "chen_total": 7,
    "chen_page": 1,
    "chen_page_size": 8,
    "chen_total_page": 1,
    "chen_keyword": ""
  }
}
```

- 新增 / 修改 / 删除响应：`{ "code": 0, "msg": "预报已新增（编号 58）", "data": { "chen_id": 58 } }`、`{ "code": 0, "msg": "预报已更新（1 行受影响）", "data": { "chen_id": 58 } }`、`{ "code": 0, "msg": "预报已删除（编号 58）", "data": { "chen_id": 58 } }`
- 失败示例：`{ "code": 400, "msg": "温度需在 -40~60 之间，且最低温度不能高于最高温度", "data": null }`
- 修改时间：2026-12-07 15:48

---

## 40. 后台新增账号

- 接口路径：`/api/admin/users`
- HTTP 方法：POST
- 请求参数：请求头 `x-chen-token`；JSON 如下：

```json
{ "chen_username": "chen_ceshi02", "chen_password": "abc123456" }
```

- 说明：账号需 3-20 位字母、数字或下划线，密码不少于 6 位；密码以 SHA-256 摘要入库
- 响应格式（成功示例）：

```json
{ "code": 0, "msg": "账号已新增：chen_ceshi02", "data": { "chen_id": 10 } }
```

- 失败示例：`{ "code": 400, "msg": "该账号已存在，请更换", "data": null }`
- 修改时间：2026-12-07 15:50


---

## 41. 后台仪表盘统计（性能优化：并发查询 + 短缓存）

- 接口路径：`/api/admin/stats`
- HTTP 方法：GET
- 请求参数：请求头 `x-chen-token`（管理员令牌），无 URL 查询与请求体
- 修改内容：账号、图文、点赞、知识库文件、知识库片段、实时天气、预报总数、近 7 天图文、点赞 TOP5 共 9 组查询由“逐条 await”改为 `Promise.all` 并发发出，总耗时按最慢的一条计算；结果加 2 秒短缓存，命中缓存的重复刷新直接返回，不再打数据库；后台任意写接口（新增 / 修改 / 删除账号、图文、预报）经 `chenAdminWrite` 中间件先清空缓存，保证刷新立即看到新数据
- 响应格式（成功示例，data 新增 `chen_query_ms`、`chen_cache` 两个字段）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "chen_user_total": 9,
    "chen_user_admin": 1,
    "chen_user_active": 9,
    "chen_user_disabled": 0,
    "chen_article_total": 17,
    "chen_article_ai": 6,
    "chen_like_total": 29,
    "chen_kb_file_total": 8,
    "chen_kb_chunk_total": 8,
    "chen_weather_update_time": "2026-12-07 16:00:04",
    "chen_forecast_total": 7,
    "chen_user_status": [
      { "chen_name": "正常账号", "chen_value": 9 },
      { "chen_name": "停用账号", "chen_value": 0 }
    ],
    "chen_article_daily": [
      { "chen_date": "12-01", "chen_count": 0 },
      { "chen_date": "12-02", "chen_count": 0 },
      { "chen_date": "12-03", "chen_count": 0 },
      { "chen_date": "12-04", "chen_count": 0 },
      { "chen_date": "12-05", "chen_count": 0 },
      { "chen_date": "12-06", "chen_count": 1 },
      { "chen_date": "12-07", "chen_count": 2 }
    ],
    "chen_top_articles": [
      { "chen_title": "傍晚的渔人码头，晚霞铺满海面", "chen_likes": 597 }
    ],
    "chen_query_ms": 2,
    "chen_cache": false,
    "chen_server_time": "2026-12-07T08:15:42.000Z"
  }
}
```

- 实测：首次请求 22 ms（含连接池建连），并发查询本身 15 ms；2 秒内重复请求 3 ms、2 ms，`chen_cache` 为 true
- 失败示例：未携带或携带过期令牌返回 `{ "code": 401, "msg": "管理员登录已失效，请重新登录", "data": null }`
- 修改时间：2026-12-07 16:25

---

## 42. AI 新闻列表（本机 MySQL）

- 接口地址：`GET /api/news/list`
- 认证：无（前台只读）
- 查询参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| chen_keyword | string | 否 | 关键字，同时在标题、摘要、正文中模糊匹配 |
| chen_category | string | 否 | 分类，取值：大模型 / 产品应用 / 研究前沿 / 行业动态 / 政策与治理；`all` 或省略表示全部 |
| chen_page | number | 否 | 页码，从 1 开始，默认 1 |
| chen_page_size | number | 否 | 每页条数，1–20，默认 5 |

- 成功返回（截取前两条）：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "chen_total": 20,
    "chen_page": 1,
    "chen_page_size": 5,
    "chen_total_page": 4,
    "chen_list": [
      {
        "chen_id": 1,
        "chen_title": "多模态大模型推理成本再降四成，长上下文成为标配",
        "chen_summary": "新一代多模态大模型通过稀疏注意力与算子融合，把长文本推理成本降低约四成，128K 上下文逐步成为默认配置。",
        "chen_content": "多家云厂商在近期技术开放日上披露……",
        "chen_category": "大模型",
        "chen_source": "智源观察",
        "chen_author": "林澈",
        "chen_tags": ["多模态", "推理成本", "长上下文"],
        "chen_view_count": 1862,
        "chen_is_top": true,
        "chen_published_at": "2026-11-23 09:20:00"
      }
    ]
  }
}
```

- 排序规则：`chen_is_top DESC, chen_published_at DESC, chen_id DESC`，置顶的 4 条固定在最前
- 数据来源：本机 MySQL 库 `chen_dalian_weather` 的 `chen_ai_news` 表（20 条，分类分布 大模型 4 / 产品应用 6 / 研究前沿 4 / 行业动态 4 / 政策与治理 2）
- 失败示例：分类不在枚举内返回 `{ "code": 400, "msg": "分类不合法", "data": null }`
- 说明：原方案由前端 supabase-js 直连 Supabase 的 REST 接口，该项目下线后域名无法解析，改为本机接口；`frontend/js/vendor/supabase-js.min.js` 仍保留，供 supabase-chat.html 调用云端 Edge Function 并在失败时降级到 `/api/chat/send`
- 修改时间：2026-12-07 18:30

---