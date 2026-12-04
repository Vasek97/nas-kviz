@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Nejdriv nainstaluj Node.js z https://nodejs.org (verze LTS). & pause & exit /b)
start "" http://localhost:3000
node server.js
pause
