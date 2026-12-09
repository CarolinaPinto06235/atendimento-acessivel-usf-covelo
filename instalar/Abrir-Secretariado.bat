@echo off
chcp 65001 >nul
rem Garante que o servidor esta a correr e abre a consola do secretariado numa janela propria.
cd /d "%~dp0.."
powershell -NoProfile -Command "try { (Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 http://localhost:8080/api/estado) | Out-Null; exit 0 } catch { exit 1 }"
if errorlevel 1 (
  start "Servidor USF Covelo" /min "%~dp0Iniciar-Servidor.bat"
  timeout /t 3 /nobreak >nul
)
call :browser
start "" "%BROWSER%" --app=http://localhost:8080/#secretariado --no-first-run
exit /b 0

:browser
set "BROWSER=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if exist "%BROWSER%" exit /b 0
set "BROWSER=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if exist "%BROWSER%" exit /b 0
set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if exist "%BROWSER%" exit /b 0
set "BROWSER=%LocalAppData%\Google\Chrome\Application\chrome.exe"
exit /b 0
