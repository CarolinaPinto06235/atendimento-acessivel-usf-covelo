@echo off
chcp 65001 >nul
title Desinstalar - Atendimento Acessível USF Covelo
set "STARTUP=%AppData%\Microsoft\Windows\Start Menu\Programs\Startup"
del "%STARTUP%\Servidor USF Covelo.lnk" 2>nul
del "%STARTUP%\Secretariado USF Covelo.lnk" 2>nul
del "%STARTUP%\USF Covelo ecra.lnk" 2>nul
del "%STARTUP%\USF Covelo sala.lnk" 2>nul
for /f "delims=" %%d in ('powershell -NoProfile -Command "[Environment]::GetFolderPath('Desktop')"') do del "%%d\Secretariado USF Covelo.lnk" 2>nul
rmdir /s /q "%LocalAppData%\AtendimentoUSFCovelo" 2>nul
netsh advfirewall firewall delete rule name="Atendimento USF Covelo" >nul 2>nul
echo Atalhos, arranque automático e regra da firewall removidos.
echo A pasta da aplicação não foi apagada; pode apagá-la à mão.
pause
