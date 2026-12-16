-- 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-09 | 大模型：DeepSeek-V4-Flash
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

-- ============================================================
-- 六、图文列表数据表（2026-11-09 追加）
-- ============================================================
USE chen_dalian_weather;

DROP TABLE IF EXISTS chen_article;
CREATE TABLE chen_article (
  chen_id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
  chen_title VARCHAR(64) NOT NULL COMMENT '图文标题',
  chen_summary VARCHAR(255) NOT NULL COMMENT '摘要',
  chen_content VARCHAR(500) NOT NULL COMMENT '详细内容',
  chen_image VARCHAR(128) NOT NULL COMMENT '配图文件名',
  chen_author VARCHAR(32) NOT NULL COMMENT '作者',
  chen_views INT NOT NULL COMMENT '阅读量',
  chen_likes INT NOT NULL COMMENT '点赞量',
  chen_publish_time DATETIME NOT NULL COMMENT '发布时间',
  chen_sort INT NOT NULL COMMENT '展示顺序'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='大连天气图文列表';

INSERT INTO chen_article (chen_title, chen_summary, chen_content, chen_image, chen_author, chen_views, chen_likes, chen_publish_time, chen_sort) VALUES
('清晨的星海广场，海风带着凉意', '今日大连晴，清晨六点的星海广场海面平静，气温 18℃，适合晨跑与观海。', '清晨六点的大连星海广场，海面泛着淡金色的光，气温 18℃，东南风 2 级。广场上已有不少晨跑的人，海鸥在岸边低飞。今天白天以晴为主，最高气温 24℃，紫外线较强，出门建议涂抹防晒并戴帽子。', 'chen_article_1.jpg', '陈依然', 1520, 236, '2026-11-09 07:30:00', 1),
('滨海路秋色正好，适合周末自驾', '秋末的滨海路两侧红黄相间，午后气温 21℃，海边风力 3 级，适宜自驾观景。', '滨海路是老大连人心中最美的海岸公路。这两天气温回升到 21℃左右，两侧的枫叶和银杏正处在最佳观赏期。建议午后出发，沿途在燕窝岭、北大桥停车观景，注意海边风大，备一件防风外套。', 'chen_article_2.jpg', '陈依然', 1980, 342, '2026-11-08 15:10:00', 2),
('初雪过后的大连老街', '昨夜小雪悄然而至，老城区红砖建筑覆上薄雪，今日最低气温 15℃，路面湿滑需注意安全。', '今晨大连迎来入冬后的第一场小雪，胜利桥一带的俄式老建筑覆上一层白霜，成为朋友圈里的热门打卡点。气象部门提醒，今日气温 15~18℃，部分路段可能结冰，出行请穿防滑鞋，老年人尽量减少外出。', 'chen_article_3.jpg', '陈依然', 2640, 487, '2026-11-07 09:20:00', 3),
('傍晚的渔人码头，晚霞铺满海面', '今日日落时分天空出现橙红色晚霞，气温 20℃，海面风力较小，是拍照的好时机。', '傍晚 17 时 40 分，大连渔人码头上空出现大片橙红色晚霞，灯塔在余晖中格外醒目。今日气温 20℃，海面风力 2 级，能见度良好。摄影爱好者建议携带三脚架，在日落前半小时到达机位。', 'chen_article_4.jpg', '陈依然', 3120, 596, '2026-11-06 19:00:00', 4),
('多云天气里的大连港', '今日多云，气温 23℃，空气良，港口作业正常，海面有轻雾。', '今日大连以多云为主，气温 23℃，空气良。清晨港口海面有轻雾，能见度约 5 公里，航运部门已加强瞭望提醒。市民出行体感舒适，适合安排户外活动。', 'chen_article_1.jpg', '陈依然', 860, 124, '2026-11-05 10:05:00', 5),
('雨中漫步东港，别有一番风景', '今日小雨，气温 19℃，湿度 82%，东港音乐喷泉周边人少景美。', '今日大连出现小雨天气，气温 19℃，湿度较高。东港商务区的栈道上行人稀少，雨中的现代建筑与海面倒影相映成趣。提醒市民出门携带雨具，驾车注意路面湿滑，保持车距。', 'chen_article_2.jpg', '陈依然', 1130, 187, '2026-11-04 16:40:00', 6),
('大风降温来袭，海边注意安全', '冷空气今夜抵达渤海湾，明日气温下降 4~6℃，沿海阵风可达 7 级。', '受冷空气影响，今夜起大连气温将下降 4~6℃，沿海地区阵风可达 7 级。气象部门提醒，海边栈道、礁石区域风浪较大，请勿靠近水边拍照；同时注意添衣保暖，预防感冒。', 'chen_article_3.jpg', '陈依然', 2210, 373, '2026-11-03 18:25:00', 7),
('冬日晴好，去金石滩看海', '今日晴，气温 22℃，金石滩国家地质公园能见度极佳，适合一日游。', '今日大连天气晴好，气温 22℃，空气优。金石滩国家地质公园的海蚀地貌在晴空下纹理清晰，能见度超过 20 公里。建议上午出发，携带防风外套和饮用水，返程前可在黄金海岸看日落。', 'chen_article_4.jpg', '陈依然', 1760, 268, '2026-11-02 11:35:00', 8);

-- ============================================================
-- 七、知识库文件表与知识片段表（2026-11-12 追加）
-- ============================================================
USE chen_dalian_weather;

DROP TABLE IF EXISTS chen_kb_chunk;
DROP TABLE IF EXISTS chen_kb_file;

CREATE TABLE chen_kb_file (
  chen_id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
  chen_file_name VARCHAR(255) NOT NULL COMMENT '原始文件名',
  chen_file_type VARCHAR(16) NOT NULL COMMENT '文件类型：pdf/txt/md',
  chen_file_size INT NOT NULL COMMENT '文件大小（字节）',
  chen_saved_name VARCHAR(255) NOT NULL COMMENT '服务器保存文件名',
  chen_chunk_count INT NOT NULL COMMENT '解析出的片段数',
  chen_status VARCHAR(16) NOT NULL COMMENT '状态：success/failed',
  chen_upload_time DATETIME NOT NULL COMMENT '上传时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文件';

INSERT INTO chen_kb_file (chen_file_name, chen_file_type, chen_file_size, chen_saved_name, chen_chunk_count, chen_status, chen_upload_time) VALUES
('大连天气服务须知.txt', 'txt', 2048, 'seed_weather_notice.txt', 1, 'success', '2026-11-12 09:00:00'),
('常见问题汇总.txt', 'txt', 4096, 'seed_faq.txt', 1, 'success', '2026-11-12 09:01:00'),
('会员与计费说明.txt', 'txt', 3072, 'seed_member.txt', 1, 'success', '2026-11-12 09:02:00'),
('营业时间与服务范围.txt', 'txt', 1536, 'seed_time.txt', 1, 'success', '2026-11-12 09:03:00'),
('大连旅游路线推荐.txt', 'txt', 5120, 'seed_travel.txt', 1, 'success', '2026-11-12 09:04:00'),
('天气预警等级说明.txt', 'txt', 2560, 'seed_warning.txt', 1, 'success', '2026-11-12 09:05:00'),
('退改与售后政策.txt', 'txt', 3584, 'seed_refund.txt', 1, 'success', '2026-11-12 09:06:00'),
('联系我们.txt', 'txt', 1024, 'seed_contact.txt', 1, 'success', '2026-11-12 09:07:00');

CREATE TABLE chen_kb_chunk (
  chen_id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
  chen_file_id INT NOT NULL COMMENT '所属文件主键',
  chen_chunk_index INT NOT NULL COMMENT '片段序号',
  chen_content TEXT NOT NULL COMMENT '片段文本内容',
  INDEX idx_kb_file (chen_file_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文本片段';

INSERT INTO chen_kb_chunk (chen_file_id, chen_chunk_index, chen_content) VALUES
(1, 1, '大连天气服务须知：本服务提供大连市区及金州、旅顺、开发区等区域的实时天气、逐小时预报与未来七天预报。数据每小时更新一次，遇到气象预警时会在页面顶部置顶提示。如需订阅短信提醒，可在会员中心开通“天气提醒”服务，每日早晚各推送一次。'),
(2, 1, '常见问题汇总：1. 为什么页面温度与手机自带天气软件不同？答：数据来源与更新时间不同，本服务以国家气象站观测数据为准，更新延迟约 10 分钟。2. 预报准确率如何？答：24 小时内准确率约 90%，3 天以上为趋势参考。3. 能否查询历史天气？答：会员可使用“历史天气”功能查询近 3 年数据。'),
(3, 1, '会员与计费说明：免费用户可查看实时天气与当日预报；会员分为月度会员 9.9 元、年度会员 79 元。会员可享受 7 天趋势预报、历史天气查询、灾害预警短信提醒、无广告浏览等权益。支持微信、支付宝支付，开通后即时生效，到期不自动续费。'),
(4, 1, '营业时间与服务范围：在线客服工作时间为每日 08:30 至 20:30，节假日不休。服务范围覆盖大连全域，其中长海县海岛地区因通信条件限制，数据更新可能延迟 1 至 2 小时。线下服务点位于大连市中山区人民路 88 号 3 层，需提前电话预约。'),
(5, 1, '大连旅游路线推荐：一日游推荐星海广场—滨海路—北大桥—老虎滩海洋公园；两日游可增加金石滩国家地质公园与发现王国；冬季推荐前往安波温泉与天门山滑雪场。海边景点风力较大，建议携带防风外套，夏季注意防晒，冬季注意路面结冰。'),
(6, 1, '天气预警等级说明：气象预警由低到高分为蓝色、黄色、橙色、红色四级，分别对应一般、较重、严重、特别严重。台风、暴雨、大风橙色及以上预警时，本服务将暂停户外活动推荐，并通过短信与站内消息同步提醒，请及时关注官方发布。'),
(7, 1, '退改与售后政策：会员服务为虚拟商品，开通后 7 天内未使用会员权益可申请全额退款；超过 7 天按剩余天数折算退款。短信提醒套餐一经发送不支持退款，如因平台原因未按约定推送，可申请补发或退款。售后问题请通过在线客服或邮箱 chen-service@example.com 提交，48 小时内回复。'),
(8, 1, '联系我们：客服邮箱 chen-service@example.com；客服电话 0411-8888 6666（工作日 09:00-18:00）；官方微信公众号“大连天气服务”；公司地址大连市中山区人民路 88 号 3 层。如需商务合作，请发送邮件至 chen-business@example.com，并注明合作方向与联系方式。');

-- ============================================================
-- 八、用户账号表（2026-11-19 追加）
-- ============================================================
USE chen_dalian_weather;

DROP TABLE IF EXISTS chen_user;

CREATE TABLE chen_user (
  chen_id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
  chen_username VARCHAR(32) NOT NULL UNIQUE COMMENT '登录账号',
  chen_password VARCHAR(64) NOT NULL COMMENT 'SHA-256 密码摘要',
  chen_role VARCHAR(16) NOT NULL DEFAULT 'user' COMMENT '角色：admin/user',
  chen_status VARCHAR(16) NOT NULL DEFAULT 'active' COMMENT '状态：active/disabled',
  chen_created_time DATETIME NOT NULL COMMENT '注册时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户账号';

INSERT INTO chen_user (chen_username, chen_password, chen_role, chen_status, chen_created_time) VALUES
('24001010703', '38704a550e6cfd27df5d1c7caddc321c624be5e6295e2b07a0af84e82b852bea', 'admin', 'active', '2026-11-01 09:00:00'),
('chen_xiaoyu', 'e72c987914e98d00c82547dc16214006ffb623667519e49ca866eea0ac1a2e6b', 'user', 'active', '2026-11-02 10:12:00'),
('chen_haoran', 'e72c987914e98d00c82547dc16214006ffb623667519e49ca866eea0ac1a2e6b', 'user', 'active', '2026-11-03 14:25:00'),
('chen_ling', '10e6af40a776f4d6cf519fe9fd8cab0f5ff2380244aeb6cf990b3a8410513d22', 'user', 'active', '2026-11-05 08:40:00'),
('chen_zimo', '1cd629ef81cdead1395d97d90a58b2c697d1a634311c659d625739c65de94614', 'user', 'active', '2026-11-07 19:05:00'),
('chen_yutong', 'e72c987914e98d00c82547dc16214006ffb623667519e49ca866eea0ac1a2e6b', 'user', 'active', '2026-11-10 11:30:00'),
('chen_ruoxi', '955d0db0afece2088aa5c6086526a0ded8763408b226230e12f42083bee7fe95', 'user', 'disabled', '2026-11-12 16:18:00'),
('chen_junjie', 'e72c987914e98d00c82547dc16214006ffb623667519e49ca866eea0ac1a2e6b', 'user', 'active', '2026-11-15 09:55:00'),
('chen_meilin', '6c1f5c9656ad6f315af2511b500a32c07017fdc7ee0a32e124af893aa437c3f9', 'user', 'active', '2026-11-18 20:10:00');

-- ============================================================
-- 九、图文点赞表与 AI 图文标记（2026-11-19 追加）
-- ============================================================
USE chen_dalian_weather;

DROP TABLE IF EXISTS chen_article_like;
CREATE TABLE chen_article_like (
  chen_id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
  chen_article_id INT NOT NULL COMMENT '图文主键',
  chen_username VARCHAR(32) NOT NULL COMMENT '点赞账号',
  chen_like_time DATETIME NOT NULL COMMENT '点赞时间',
  UNIQUE KEY uk_article_user (chen_article_id, chen_username),
  KEY idx_user (chen_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='图文点赞记录';

INSERT INTO chen_article_like (chen_article_id, chen_username, chen_like_time) VALUES
(1, 'chen_xiaoyu', '2026-11-10 08:20:00'),
(2, 'chen_xiaoyu', '2026-11-10 08:22:00'),
(4, 'chen_xiaoyu', '2026-11-11 19:05:00'),
(2, 'chen_haoran', '2026-11-09 12:10:00'),
(3, 'chen_haoran', '2026-11-09 12:12:00'),
(7, 'chen_haoran', '2026-11-12 18:40:00'),
(4, 'chen_ling', '2026-11-11 20:00:00'),
(8, 'chen_ling', '2026-11-13 09:30:00'),
(5, 'chen_zimo', '2026-11-14 10:15:00'),
(6, 'chen_yutong', '2026-11-15 16:45:00'),
(1, 'chen_junjie', '2026-11-16 07:50:00'),
(8, 'chen_meilin', '2026-11-18 20:30:00');

-- 给图文表增加 AI 生成标记（0 往期图文，1 AI 生成）
ALTER TABLE chen_article ADD COLUMN chen_ai TINYINT NOT NULL DEFAULT 0 COMMENT '是否 AI 生成：1是 0否' AFTER chen_sort;

-- ============================================================
-- 十、知识库文件按账号隔离（2026-11-19 追加）
-- ============================================================
USE chen_dalian_weather;

-- 知识库文件增加归属账号，原有资料默认归属演示账号 chen_xiaoyu
ALTER TABLE chen_kb_file ADD COLUMN chen_username VARCHAR(32) NOT NULL DEFAULT '' COMMENT '上传账号' AFTER chen_id;

UPDATE chen_kb_file SET chen_username = 'chen_xiaoyu' WHERE chen_username = '';

-- 说明：chen_user 的编号重排由后端在查询/删除时自动执行，无需额外建表
-- 示例（等价于后端自动执行的效果）：
-- UPDATE chen_user SET chen_id = 9 WHERE chen_id = 11;
-- ALTER TABLE chen_user AUTO_INCREMENT = 10;

-- ============================================================
-- 十一、后台内容管理新增的图文测试数据（2026-12-07 追加）
-- 说明：本节数据通过后端 POST /api/admin/articles 接口写入，
--       用于验证后台新增功能与仪表盘“近 7 天新增图文”图表，无表结构变更。
-- ============================================================
USE chen_dalian_weather;

INSERT INTO chen_article
(chen_id, chen_title, chen_summary, chen_content, chen_image, chen_author, chen_views, chen_likes, chen_publish_time, chen_sort, chen_ai)
VALUES
(15, '今日大连风力减弱，午后气温回升至 12℃',
 '冷空气影响结束，今天白天大连以多云为主，西南风 3 级，午后最高气温回到 12℃。',
 '冷空气主体今天凌晨东移入海，大连市区风力由 5 级减弱到 3 级。气象台监测显示，上午 8 时市区气温 4℃，随着日照增强，午后最高气温回升到 12℃，体感比前两天明显舒适。需要注意的是，早晚温差仍然接近 10℃，出门上班、上学最好还是穿一件外套。海边风浪减小，滨海路、东港一带适合傍晚散步看海。',
 'weather_sunny.jpg', '陈依然', 86, 12, '2026-12-07 09:20:00', 21, 0),
(16, '明天有小雨，出门记得带伞',
 '受高空槽影响，明天大连将出现一次小雨过程，气温 6~11℃，路面湿滑注意慢行。',
 '根据最新天气形势分析，明天上午开始大连自西向东出现小雨，降水主要集中在中午到傍晚，累计雨量 3~8 毫米。白天最高气温 11℃，夜间降到 6℃，东北风 4 级。雨天能见度下降，早高峰驾车请保持车距、开启近光灯；步行建议穿防滑鞋，带好雨具。降水结束后气温还会小幅下降，注意及时添衣。',
 'weather_rain.jpg', '陈依然', 54, 9, '2026-12-06 17:05:00', 22, 0),
(17, '周末晴好，适合去星海广场散步（已更新）',
 '周六、周日大连以晴为主，最高气温 13℃，风力不大，适合户外活动。',
 '周末两天大连受高压控制，天气晴好，天空云量少，最高气温 13℃，最低气温 5℃，西南风 2~3 级。这样的天气很适合去星海广场、滨海路、东港音乐喷泉一带散步拍照。午后紫外线中等，注意防晒；海边风比市区略大，建议带一件薄外套。周日夜间云量增多，下周一可能再有一次弱降水过程。',
 'weather_sunset.jpg', '陈依然', 73, 15, '2026-12-07 08:10:00', 23, 0);


-- ============================================================
-- 十二、AI 新闻表（2026-12-16 追加）
-- 说明：新闻列表由本机 MySQL 的 chen_ai_news 表驱动，支持置顶、
--       发布时间倒序、关键字与分类筛选、分页；数据为测试数据。
-- ============================================================
USE chen_dalian_weather;

DROP TABLE IF EXISTS chen_ai_news;
CREATE TABLE chen_ai_news (
  chen_id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
  chen_title VARCHAR(200) NOT NULL COMMENT '新闻标题',
  chen_summary VARCHAR(500) NOT NULL COMMENT '一句话摘要（列表展示）',
  chen_content TEXT NOT NULL COMMENT '正文（详情展示）',
  chen_category VARCHAR(32) NOT NULL COMMENT '分类：大模型/产品应用/行业动态/研究前沿/政策与治理',
  chen_source VARCHAR(64) NOT NULL COMMENT '来源媒体',
  chen_author VARCHAR(32) DEFAULT NULL COMMENT '作者',
  chen_tags VARCHAR(200) NOT NULL DEFAULT '' COMMENT '标签（逗号分隔）',
  chen_view_count INT NOT NULL DEFAULT 0 COMMENT '阅读量',
  chen_is_top TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否置顶：1是 0否',
  chen_published_at DATETIME NOT NULL COMMENT '发布时间',
  KEY idx_chen_news_order (chen_is_top, chen_published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI 新闻列表';

INSERT INTO chen_ai_news
(chen_id, chen_title, chen_summary, chen_content, chen_category, chen_source, chen_author, chen_tags, chen_view_count, chen_is_top, chen_published_at)
VALUES
(1,'多模态大模型推理成本再降四成，长上下文成为标配','新一代多模态大模型通过稀疏注意力与算子融合，把长文本推理成本降低约四成，128K 上下文逐步成为默认配置。','多家云厂商在近期技术开放日上披露，新一代多模态大模型在长上下文场景下的单位推理成本较上一代下降约四成。技术团队通过稀疏注意力、KV 缓存压缩与算子融合，在效果基本不变的前提下显著降低显存占用。业内普遍认为，128K 上下文将从差异化卖点转为基础设施标配。','大模型','智源观察','林澈','多模态,推理成本,长上下文',1862,1,'2026-11-23 09:20:00'),(2,'开源社区发布新一代 MoE 架构，激活参数仅 12B','新开源的混合专家模型总参数 240B、激活参数 12B，中文推理与代码榜单成绩接近闭源旗舰模型。','该模型采用细粒度专家路由与共享专家设计，在保持训练稳定的同时降低了推理时的计算量。官方公布的评测显示，其在中文理解、数学推理和代码生成三类任务上均达到同尺寸模型领先水平，并同步开源了量化版本，可在单张消费级显卡上运行。社区预计将出现大量垂直领域微调版本。','大模型','开源前线','周予安','开源,MoE,模型发布',1543,1,'2026-11-23 08:05:00'),(3,'国内首个城市级 AI 气象预报平台上线，分钟级更新','该平台融合雷达、卫星与地面观测数据，可实现分钟级降水预报，并为交通、文旅场景提供定制提醒。','平台以区域高分辨率数值模式为底座，叠加 AI 订正模型，对短时强降水、大风等天气的预报时效提升到分钟级。首批接入的场景包括城市交通调度、景区客流预警和户外活动提示。平台负责人表示，后续将开放接口，方便第三方应用调用实时天气与预警数据。','产品应用','城市数字化周刊','陈慕白','气象,城市治理,实时预报',1320,0,'2026-11-22 19:40:00'),(4,'AI 编程助手渗透率过半，代码评审覆盖率明显提升','调查显示超过半数受访开发团队已日常使用 AI 编程助手，代码评审环节的自动化覆盖率随之提高。','最新开发者调查覆盖两千余名工程师，结果显示 AI 编程助手已从尝鲜工具变为日常工作流的一部分。受访者普遍认为，助手在样板代码生成、单测补全和代码解释方面收益最明显。与此同时，团队开始建立 AI 生成代码的评审规范，要求关键模块必须人工复核。','行业动态','开发者调查报告','许知远','编程助手,研发效率,工程实践',1105,0,'2026-11-22 14:10:00'),(5,'研究团队提出思维链压缩方法，推理延迟降低三成','新论文通过合并冗余推理步骤，在数学与逻辑任务上保持准确率的同时，将推理延迟降低约 35%。','研究团队发现，大模型在复杂推理中会产生大量重复中间步骤。他们提出一种可训练的压缩策略，把等价推理路径合并为更短的链式结构，并在多个开源模型上验证。实验显示，压缩后的模型在数学竞赛题与逻辑推理数据集上准确率基本持平，平均响应时间明显缩短，为端侧部署提供了新思路。','研究前沿','AI 研究速递','苏晚','思维链,推理优化,论文',968,0,'2026-11-22 10:25:00'),(6,'多模态智能体落地工业质检，缺陷识别准确率达 99.2%','某制造企业将视觉与语言模型结合，构建可解释的质检智能体，缺陷识别准确率达到 99.2%。','该系统先由视觉模型定位疑似缺陷区域，再由语言模型结合工艺文档给出判定依据与处理建议，质检人员可在界面上查看每一步推理。上线三个月后，漏检率下降明显，新人培训周期也由数周缩短到数天。企业计划把方案复制到更多产线。','产品应用','智能制造观察','何嘉树','工业质检,智能体,多模态',842,0,'2026-11-21 16:30:00'),(7,'生成式 AI 服务新规落地：合成内容需显著标识','新规要求生成式 AI 服务对图片、音视频等合成内容添加显著标识，并保存必要的生成记录。','监管文件明确，服务提供者应在生成内容中添加可感知标识，并在元数据中保留来源信息，便于追溯。对涉及公共传播的场景，平台还需建立投诉与核查机制。业内人士认为，标识要求将推动内容平台升级审核流程，也会促使模型厂商提供更完善的输出水印能力。','政策与治理','政策观察室','程一鸣','监管,合成内容,标识',1206,0,'2026-11-21 11:00:00'),(8,'医疗大模型进入三甲医院试点，辅助影像诊断','多模态医疗大模型在多家三甲医院开展试点，可辅助医生完成影像初筛与报告草稿撰写。','试点项目覆盖影像、病理和门诊病历三类场景。模型先给出初步结论与可疑病灶位置，医生在此基础上复核并修改报告。院方表示，模型不会替代医生决策，主要作用是减少重复劳动、统一报告术语。试点期结束后将评估其对诊断效率和漏诊率的影响。','产品应用','健康科技报','吴清和','医疗AI,影像诊断,试点',1094,1,'2026-11-20 18:20:00'),(9,'端侧小模型性能突破，手机本地推理成为可能','新一代端侧模型在 3B 规模下实现接近云端 7B 模型的效果，手机本地运行流畅度明显提升。','模型通过结构化剪枝、低比特量化与算子级优化，把内存占用压缩到手机可承受范围。实测中，离线翻译、会议摘要与相册语义搜索等任务均可在本地完成，响应时间稳定在数百毫秒。隐私敏感场景不再需要上传原始数据，也为弱网环境提供了可用性保障。','大模型','终端技术评论','郑南乔','端侧AI,小模型,隐私',977,0,'2026-11-20 09:45:00'),(10,'AI 视频生成进入可控编辑阶段，支持镜头级调整','视频生成模型新增镜头运动、主体替换与局部重绘能力，生成结果可按时间轴精细调整。','新版本允许创作者先用文本描述整体分镜，再对单个镜头调整机位、光线和时长，局部区域还支持蒙版重绘。测试创作者反馈，可控性提升后返工次数明显减少。平台同时上线了素材版权校验，避免生成内容与受保护作品高度相似。','产品应用','影像创作志','沈亦然','视频生成,可控编辑,创作工具',1348,0,'2026-11-19 20:10:00'),(11,'向量数据库发布混合检索新版本，召回率提升 18%','新版本融合稠密向量、稀疏关键词与元数据过滤，在多语言检索基准上召回率提升约 18%。','官方介绍，混合检索会根据查询类型自动分配各路召回权重，并对结果做重排序。对于长文档与表格类知识，新增的分块策略可以减少语义割裂。开发者可通过配置项调整召回与延迟的平衡，适合知识库问答、站内搜索等场景。','行业动态','数据基础设施周刊','罗清','向量数据库,混合检索,RAG',736,0,'2026-11-19 15:35:00'),(12,'AI 安全评测基准更新，新增多轮诱导攻击场景','新版安全评测基准加入多轮对话诱导、工具调用越权等场景，更贴近真实使用环境。','评测团队指出，单轮问答已难以覆盖实际风险，攻击者往往通过多轮铺垫逐步绕过限制。新基准包含数千条对抗样本，覆盖内容安全、隐私泄露和工具滥用三类风险，并公布了评分细则，方便模型厂商对比改进。','研究前沿','AI 安全实验室','顾言之','AI安全,评测基准,对齐',689,0,'2026-11-18 17:05:00'),(13,'高校开设 AI 通识课程，覆盖全部本科专业','多所高校将人工智能通识课纳入培养方案，非计算机专业学生也需完成基础实践项目。','课程内容包括大模型基本原理、提示词方法、数据伦理与典型行业应用，配套的实验平台提供可视化训练与推理环境。教务部门表示，课程目标不是培养算法工程师，而是让学生具备正确使用和评估 AI 工具的能力。首批选课人数超出预期。','行业动态','高等教育观察','白露','AI教育,通识课,人才培养',915,0,'2026-11-18 09:30:00'),(14,'智能客服接入情感识别，投诉解决率提升 12%','客服系统引入情感识别与对话策略，在识别到负面情绪时自动升级人工，投诉解决率提升约 12%。','系统会结合文本语气、响应间隔与会话历史判断用户情绪，并在合适时机转接人工坐席，同时把关键信息整理成摘要。运营数据显示，平均处理时长缩短，重复投诉减少。团队强调，情感判断结果只作为辅助信号，最终处理仍由人工确认。','产品应用','客户体验研究','孟迟','智能客服,情感识别,服务体验',803,0,'2026-11-17 16:00:00'),(15,'语音大模型支持 60 种方言实时转写','新版语音大模型新增 60 种方言与口音的实时转写能力，普通话混说场景识别准确率明显提升。','模型采用大规模多语种预训练与方言自适应技术，在会议、客服和短视频字幕等场景中表现稳定。针对中英混说与专业术语，系统支持自定义词表。开发者可通过接口按需选择低延迟或高精度模式，便于在不同终端上部署。','大模型','语音技术前沿','秦朗','语音识别,方言,实时转写',1127,0,'2026-11-16 14:25:00'),(16,'数据中心液冷改造加速，AI 算力集群 PUE 降至 1.1','多个新建 AI 算力中心采用冷板式液冷方案，能源使用效率 PUE 降至 1.1 左右。','随着高密度 GPU 机柜普及，传统风冷逐渐难以满足散热需求。新建数据中心通过冷板液冷、余热回收与智能调优，把 PUE 控制在 1.1 附近，同时降低了机房噪音。运维团队表示，液冷系统对运维流程提出新要求，需要更精细的漏液监测与压力管理。','行业动态','算力产业观察','邓子航','数据中心,液冷,算力',654,0,'2026-11-15 11:15:00'),(17,'开源 RAG 框架支持多模态知识库检索','新版开源 RAG 框架可同时检索文本、图片与表格，并支持引用溯源与增量更新。','框架把不同模态的内容统一编码到检索空间，回答时自动附带原文片段与页码，方便用户核对。新增的增量索引能力让知识库更新无需全量重建，适合文档持续增长的企业场景。项目维护者表示，后续将补充更多解析器与评测脚本。','研究前沿','开源技术观察','叶青','RAG,多模态,知识库',587,0,'2026-11-14 10:40:00'),(18,'生成式 AI 版权纠纷案宣判，明确训练数据使用边界','首例生成式 AI 版权纠纷案宣判，法院就训练数据使用与输出相似度认定给出裁判思路。','判决围绕训练阶段的数据来源合法性、输出内容与原作品的实质性相似程度展开，并区分了合理使用与侵权的情形。法律界人士认为，该案为后续同类纠纷提供了参考，也提醒企业在数据采集与内容生成环节保留完整的授权与审计记录。','政策与治理','法治与科技','韩沐','版权,训练数据,合规',1289,1,'2026-11-12 09:10:00'),(19,'AI 天气预报模型提前七天预测台风路径','AI 气象模型在台风路径预测中把有效预报时效提前到七天，误差较传统方法进一步缩小。','研究团队使用历史再分析数据训练模型，并结合实时卫星与雷达观测做滚动订正。对比试验显示，七天内路径预测的平均误差低于传统集合预报。专家指出，AI 模型仍需与传统数值模式互补，尤其在极端天气的强度预报上继续验证。','研究前沿','气象科技前沿','陈依然','AI气象,台风预报,数值模式',1421,0,'2026-11-08 15:50:00'),(20,'本地生活平台上线 AI 行程规划，串联天气与出行','平台推出 AI 行程规划功能，结合实时天气、交通与景点热度，为周末出行生成个性化路线。','用户输入出发地、时间和偏好后，系统会综合天气状况推荐室内或户外备选方案，并实时提示降雨与大风风险。行程可一键同步到日历，遇到天气突变时自动推送调整建议。平台表示，后续将接入更多城市与公共交通数据。','产品应用','城市生活报','夏知微','行程规划,天气,本地生活',1058,0,'2026-11-05 13:00:00');
