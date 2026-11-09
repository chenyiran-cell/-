@echo off
chcp 65001 >nul
title 大连天气网页 - 后端服务
cd /d "%~dp0backend"
echo ==========================================
echo   大连天气网页 后端服务启动中...
echo   访问地址：http://localhost:8703/index.html
echo ==========================================
node app.js
pause
