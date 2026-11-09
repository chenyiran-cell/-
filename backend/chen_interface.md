# 接口文档（追加记录，禁止覆盖）

> 姓名：陈依然 | 学号：24001010703 | 大模型：DeepSeek-V4.1-Flash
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
