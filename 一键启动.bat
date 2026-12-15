@echo off
title 墨页 · 一键启动
setlocal enabledelayedexpansion
set "ROOT=%~dp0"
echo ==============================================
echo   墨页在线文档管理平台 · 一键启动
echo ==============================================
echo.
echo [1/4] 检查 MySQL 服务...
sc query MySQLDefaults | findstr /i "RUNNING" >nul
if errorlevel 1 (
    echo       MySQL 未运行，尝试启动服务 MySQLDefaults ...
    net start MySQLDefaults
    if errorlevel 1 echo       [警告] 服务启动失败，请以管理员身份运行或手动启动 MySQL。
) else (
    echo       MySQL 已在运行，跳过。
)
echo.
echo [2/4] 检查后端 8080 ...
netstat -ano | findstr "LISTENING" | findstr ":8080 " >nul
if errorlevel 1 (
    set "JAR="
    for %%f in ("%ROOT%backend\target\*.jar") do set "JAR=%%f"
    if not defined JAR set "JAR=C:\tools\backend\springbootpkh49.jar"
    echo       启动后端：!JAR!
    start "moye-backend-8080" cmd /k "java -jar !JAR!"
) else (
    echo       后端已在 8080 运行，跳过。
)
echo.
echo [3/4] 检查管理后台 5173 ...
netstat -ano | findstr "LISTENING" | findstr ":5173 " >nul
if errorlevel 1 (
    echo       启动 admin 开发服务...
    start "moye-admin-5173" cmd /k "cd /d %ROOT%admin & (if not exist node_modules npm i) & npm run dev"
) else (
    echo       admin 已在 5173 运行，跳过。
)
echo.
echo [4/4] 检查前台工作台 5174 ...
netstat -ano | findstr "LISTENING" | findstr ":5174 " >nul
if errorlevel 1 (
    echo       启动 front 开发服务...
    start "moye-front-5174" cmd /k "cd /d %ROOT%front & (if not exist node_modules npm i) & npm run dev"
) else (
    echo       front 已在 5174 运行，跳过。
)
echo.
echo 等待服务就绪...
ping -n 9 127.0.0.1 >nul
echo ==============================================
echo   前台工作台  http://localhost:5174
echo     访客免登录只读；员工 zhangsan/123456、lisi/123456
echo   管理后台    http://localhost:5173   admin/123
echo   后端接口    http://localhost:8080/springbootpkh49/
echo   关闭服务：在对应标题窗口按 Ctrl+C
echo ==============================================
start "" http://localhost:5174
ping -n 6 127.0.0.1 >nul
endlocal