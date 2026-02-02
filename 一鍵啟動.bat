@echo off
echo 正在啟動打卡系統...
echo 請不要關閉這個視窗，直到您不想使用為止。
echo.

:: Open the browser after a short delay
timeout /t 2 >nul
start http://localhost:3000
start http://localhost:3000/admin.html

:: Start the server
node server.js
pause
