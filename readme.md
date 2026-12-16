# 大连天气网页

- 姓名：陈依然
- 学号：24001010703
- 项目类别：Web 前端 + 后端综合实训项目

## 项目简介

一个展示大连天气信息的网站，前端使用原生 HTML/CSS/JavaScript 实现，后端使用 Node.js + Express 提供 RESTful 接口，天气数据存储在 MySQL 数据库中。在大模型接入部分实现了多轮对话与历史摘要压缩、知识库检索问答（RAG）、商业评论情感分析、图像识别与语音识别五类 AI 应用。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML、CSS、JavaScript（无任何第三方库与 CDN） |
| 后端 | Node.js + Express（RESTful + MVC） |
| 数据库 | MySQL |

## 目录结构

```text
chen/
├── agents.md                 项目开发规则
├── chenyiran_prompt.md       开发指令记录
├── README.md                 项目说明
├── start.bat                 一键启动后端服务
├── frontend/                 前端静态资源
│   ├── index.html            首页（姓名/学号/项目信息 + 页面导航 + canvas 背景）
│   ├── weather.html          大连天气网页
│   ├── article.html          天气资讯页
│   ├── database.html         数据库连接测试
│   ├── chat.html             多轮对话（较早记录自动压缩为摘要）
│   ├── kb.html               知识库问答（RAG 检索增强）
│   ├── reviews.html          商业评论情感分析（上传 Excel）
│   ├── ai.html               图像识别与语音识别（现场录音转写）
│   ├── css/                  样式文件
│   ├── js/                   脚本文件
│   ├── images/               页面配图
│   └── fonts/                iconfont 图标文件（预留）
└── backend/                  后端服务
    ├── app.js                服务入口（端口 8703）
    ├── .env                  数据库凭据（不纳入版本控制）
    ├── config/               数据库连接池
    ├── models/               数据模型层
    ├── controllers/          控制器层
    ├── routes/               路由层
    ├── chen_interface.md     接口文档（追加记录）
    └── chen_database.md      数据库 SQL 脚本（追加记录）
```

## 运行方式

1. 启动 MySQL 服务（默认端口 3306）。
2. 如需重建数据库，执行 `backend/chen_database.md` 中的 SQL。
3. 按需修改 `backend/.env` 中的数据库凭据。
4. 双击根目录 `start.bat`（或执行 `cd backend && npm start`）启动后端。
5. 浏览器访问 <http://localhost:8703/index.html>。

## 接口一览

| 接口 | 方法 | 说明 |
| --- | --- | --- |
| `/api/weather/all` | GET | 天气页面全部数据 |
| `/api/weather/current` | GET | 实时天气 |
| `/api/weather/hourly` | GET | 逐小时预报 |
| `/api/weather/forecast` | GET | 未来几天预报 |
| `/api/weather/hot` | GET | 天气热榜 |
| `/api/db/test` | POST | 测试数据库连接 |
| `/api/article/list` | GET | 文章列表 |
| `/api/chat/send` | POST | 多轮对话（带历史摘要） |
| `/api/chat/compress` | POST | 历史记录压缩为摘要 |
| `/api/kb/upload` | POST | 上传 PDF / TXT / MD 并解析入库 |
| `/api/kb/files` | GET | 已入库资料列表 |
| `/api/kb/ask` | POST | 基于知识库问答（RAG） |
| `/api/kb/files/:chen_id` | DELETE | 删除资料（同步清理片段与文件） |
| `/api/review/analyze` | POST | 上传 Excel 评论，大模型逐条分类 |
| `/api/ai/vision` | POST | 上传图片，视觉大模型识别内容与文字 |
| `/api/ai/asr` | POST | 上传音频（现场录音转 WAV），大模型语音转写 |

统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功。

## 项目发布

- 仓库地址：<https://github.com/chenyiran-cell/->
- 分支：`master`，公开仓库，可直接 clone 后按“运行方式”启动。
