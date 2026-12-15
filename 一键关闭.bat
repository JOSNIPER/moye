@echo off
title 墨页 · 一键关闭
setlocal enabledelayedexpansion
echo ==============================================
echo   墨页在线文档管理平台 · 一键关闭
echo   只关 8080 / 5173 / 5174 三个服务，不动 MySQL
echo ==============================================
echo.
for %%p in (8080 5173 5174) do (
    set "FOUND="
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr "LISTENING" ^| findstr ":%%p "') do (
        set "FOUND=1"
        echo   关闭端口 %%p 的进程 PID %%a ...
        taskkill /F /T /PID %%a >nul 2>&1
    )
    if not defined FOUND echo   端口 %%p 无服务在跑，跳过。
)
echo.
echo   清理残留服务窗口...
taskkill /F /FI "WINDOWTITLE eq moye-backend-8080*" >nul 2>&1
taskkill /F /FI "WINDOWTITLE eq moye-admin-5173*" >nul 2>&1
taskkill /F /FI "WINDOWTITLE eq moye-front-5174*" >nul 2>&1
echo.
echo   已关闭。MySQL 服务保持运行（数据库不受影响）。
echo   再次使用请双击「一键启动.bat」。
ping -n 4 127.0.0.1 >nul
endlocal