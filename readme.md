# 大连天气网页

- 姓名：陈依然
- 学号：24001010703
- 项目类别：Web 前端 + 后端综合实训项目

## 项目简介

一个展示大连天气信息的网站，前端使用原生 HTML/CSS/JavaScript 实现，后端使用 Node.js + Express 提供 RESTful 接口，天气数据存储在 MySQL 数据库中。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML、CSS、JavaScript（无任何第三方库与 CDN） |
| 后端 | Node.js + Express（RESTful + MVC） |
| 数据库 | MySQL |

## 目录结构

```text
chen/
├── AGENTS.md                 项目开发规则
├── chenyiran_prompt.md       开发指令记录
├── readme.md                 项目说明
├── start.bat                 一键启动后端服务
├── frontend/                 前端静态资源
│   ├── index.html            首页（姓名/学号/项目信息 + 页面导航 + canvas 背景）
│   ├── weather.html          大连天气网页
│   ├── database.html         数据库连接测试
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

统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功。
