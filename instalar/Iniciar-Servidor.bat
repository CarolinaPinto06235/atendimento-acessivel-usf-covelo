@echo off
chcp 65001 >nul
title Servidor - Atendimento Acessivel USF Covelo
rem Inicia o servidor local. Os dados ficam so em memoria.
cd /d "%~dp0.."
where node >nul 2>nul || (echo O Node.js nao esta instalado. Execute primeiro "Instalar-Secretariado.bat". & pause & exit /b 1)
node servidor\servidor.js
pause
