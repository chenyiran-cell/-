-- 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
-- 执行方式：mysql --host=127.0.0.1 --port=3306 --user=root --password=root < backend/chen_database.md
-- 说明：本文件仅保留可执行 SQL（建库、建表、插入测试数据），可据此在新机器上完整重建数据库

-- ============================================================
-- 一、创建数据库
-- ============================================================
CREATE DATABASE IF NOT EXISTS chen_dalian_weather DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE chen_dalian_weather;

-- ============================================================
-- 二、实时天气表
-- ============================================================
DROP TABLE IF EXISTS chen_weather_current;
CREATE TABLE chen_weather_current (
  chen_id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
  chen_city VARCHAR(32) NOT NULL COMMENT '城市名称',
  chen_temp INT NOT NULL COMMENT '当前温度（摄氏度）',
  chen_cond VARCHAR(32) NOT NULL COMMENT '天气状况',
  chen_aqi VARCHAR(32) NOT NULL COMMENT '空气质量',
  chen_humidity INT NOT NULL COMMENT '湿度（百分比）',
  chen_wind VARCHAR(64) NOT NULL COMMENT '风向风力',
  chen_tip VARCHAR(255) NOT NULL COMMENT '天气提示',
  chen_update_time DATETIME NOT NULL COMMENT '数据更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='大连实时天气';

INSERT INTO chen_weather_current (chen_city, chen_temp, chen_cond, chen_aqi, chen_humidity, chen_wind, chen_tip, chen_update_time) VALUES
('大连', 24, '晴', '空气优', 55, '东南风 3 级', '今日紫外线较强，出门注意防晒，早晚温差较大建议带薄外套。', '2026-11-09 08:00:00'),
('大连', 23, '多云', '空气良', 60, '南风 2 级', '云量增多，适合户外散步，午后注意补水。', '2026-11-08 08:00:00'),
('大连', 21, '阴', '空气良', 68, '东风 3 级', '天色阴沉，体感偏凉，建议增加一件外套。', '2026-11-07 08:00:00'),
('大连', 19, '小雨', '空气优', 82, '东北风 4 级', '有阵雨，出行请携带雨具，注意路面湿滑。', '2026-11-06 08:00:00'),
('大连', 25, '晴', '空气优', 50, '东南风 2 级', '海风清爽，适合海边骑行与慢跑。', '2026-11-05 08:00:00'),
('大连', 18, '中雨', '空气良', 88, '北风 5 级', '风力较大且持续降雨，请减少海边活动。', '2026-11-04 08:00:00'),
('大连', 16, '小雪', '空气优', 75, '西北风 4 级', '初雪到访，路面可能结冰，请注意防滑保暖。', '2026-11-03 08:00:00'),
('大连', 22, '晴转多云', '空气良', 58, '南风 3 级', '天气舒适，适宜安排户外教学活动。', '2026-11-02 08:00:00');

-- ============================================================
-- 三、逐小时预报表
-- ============================================================
DROP TABLE IF EXISTS chen_weather_hourly;
CREATE TABLE chen_weather_hourly (
  chen_id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
  chen_city VARCHAR(32) NOT NULL COMMENT '城市名称',
  chen_hour_label VARCHAR(16) NOT NULL COMMENT '小时标签',
  chen_temp INT NOT NULL COMMENT '温度（摄氏度）',
  chen_cond VARCHAR(32) NOT NULL COMMENT '天气状况',
  chen_sort INT NOT NULL COMMENT '展示顺序'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='大连逐小时预报';

INSERT INTO chen_weather_hourly (chen_city, chen_hour_label, chen_temp, chen_cond, chen_sort) VALUES
('大连', '现在', 24, '晴', 1),
('大连', '14时', 25, '晴', 2),
('大连', '15时', 25, '多云', 3),
('大连', '16时', 24, '多云', 4),
('大连', '17时', 23, '阴', 5),
('大连', '18时', 21, '阴', 6),
('大连', '19时', 20, '小雨', 7),
('大连', '20时', 19, '小雨', 8);

-- ============================================================
-- 四、未来几天预报表
-- ============================================================
DROP TABLE IF EXISTS chen_weather_forecast;
CREATE TABLE chen_weather_forecast (
  chen_id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
  chen_city VARCHAR(32) NOT NULL COMMENT '城市名称',
  chen_day_label VARCHAR(16) NOT NULL COMMENT '日期标签',
  chen_cond VARCHAR(32) NOT NULL COMMENT '天气状况',
  chen_temp_low INT NOT NULL COMMENT '最低温度',
  chen_temp_high INT NOT NULL COMMENT '最高温度',
  chen_icon VARCHAR(64) NOT NULL COMMENT '配图文件名',
  chen_sort INT NOT NULL COMMENT '展示顺序'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='大连未来几天预报';

INSERT INTO chen_weather_forecast (chen_city, chen_day_label, chen_cond, chen_temp_low, chen_temp_high, chen_icon, chen_sort) VALUES
('大连', '明天', '晴', 22, 26, 'weather_sunny.jpg', 1),
('大连', '后天', '中雨', 19, 23, 'weather_rain.jpg', 2),
('大连', '周三', '多云', 18, 24, 'weather_sunset.jpg', 3),
('大连', '周四', '阴', 17, 22, 'weather_rain.jpg', 4),
('大连', '周五', '小雪', 15, 18, 'weather_snow1.jpg', 5),
('大连', '周六', '小雪', 14, 17, 'weather_snow2.jpg', 6),
('大连', '周日', '晴', 16, 21, 'weather_sunny.jpg', 7),
('大连', '下周一', '晴', 17, 23, 'weather_sunny.jpg', 8);

-- ============================================================
-- 五、天气热榜表
-- ============================================================
DROP TABLE IF EXISTS chen_weather_hot;
CREATE TABLE chen_weather_hot (
  chen_id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
  chen_title VARCHAR(64) NOT NULL COMMENT '话题标题',
  chen_heat VARCHAR(32) NOT NULL COMMENT '热度',
  chen_likes VARCHAR(32) NOT NULL COMMENT '点赞数',
  chen_comments VARCHAR(32) NOT NULL COMMENT '评论数',
  chen_image VARCHAR(64) NOT NULL COMMENT '配图文件名',
  chen_sort INT NOT NULL COMMENT '榜单顺序'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='大连天气热榜';

INSERT INTO chen_weather_hot (chen_title, chen_heat, chen_likes, chen_comments, chen_image, chen_sort) VALUES
('南方多地迎来降温', '128万', '12万', '8600', 'weather_sunny.jpg', 1),
('华东地区今日有中雨', '98万', '8万', '5200', 'weather_rain.jpg', 2),
('今日晚霞绝美上热搜', '76万', '5万', '3100', 'weather_sunset.jpg', 3),
('大连海滨迎来观雪季', '65万', '4.2万', '2600', 'weather_snow1.jpg', 4),
('冷空气今夜抵达渤海湾', '58万', '3.6万', '2100', 'weather_snow2.jpg', 5),
('星海广场晨跑温度适宜', '42万', '2.8万', '1500', 'weather_sunny.jpg', 6),
('雨天出行安全提示', '35万', '2.1万', '1200', 'weather_rain.jpg', 7),
('冬季穿衣搭配指南', '29万', '1.9万', '980', 'weather_snow1.jpg', 8);
