@echo off
chcp 65001 >nul
title Instalar - computador do secretariado (USF Covelo)
echo.
echo  ===========================================================
echo   Atendimento Acessível USF Covelo - computador do SECRETARIADO
echo  ===========================================================
echo.
echo  Este computador vai ficar com o servidor da aplicação.
echo  O ecrã tátil e o ecrã da sala de espera ligam-se a ele pela rede da USF.
echo.
set "APP=%~dp0.."
for %%I in ("%APP%") do set "APP=%%~fI"

rem 1) Node.js
where node >nul 2>nul
if errorlevel 1 (
  echo  [1/4] A instalar o Node.js ^(necessário para o servidor^)...
  winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
  if errorlevel 1 (
    echo.
    echo  Não foi possível instalar o Node.js automaticamente.
    echo  Instale-o a partir de https://nodejs.org ^(versão LTS^) e execute este ficheiro de novo.
    pause & exit /b 1
  )
  echo.
  echo  Node.js instalado. Feche esta janela e execute "Instalar-Secretariado.bat" outra vez.
  pause & exit /b 0
) else (
  echo  [1/4] Node.js já instalado.
)

rem 2) Permitir ligações da rede da USF (precisa de administrador)
echo  [2/4] A abrir a porta 8080 na firewall do Windows...
netsh advfirewall firewall delete rule name="Atendimento USF Covelo" >nul 2>nul
netsh advfirewall firewall add rule name="Atendimento USF Covelo" dir=in action=allow protocol=TCP localport=8080 profile=domain,private >nul 2>nul
if errorlevel 1 (
  echo        AVISO: não foi possível. Clique com o botão direito neste ficheiro e escolha
  echo        "Executar como administrador", ou peça aos serviços informáticos para abrir a porta TCP 8080.
) else (
  echo        Porta 8080 aberta para a rede interna.
)

rem 3) Arranque automático e atalho no ambiente de trabalho
echo  [3/4] A criar o arranque automático e o atalho "Secretariado USF Covelo"...
set "STARTUP=%AppData%\Microsoft\Windows\Start Menu\Programs\Startup"
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$w=New-Object -ComObject WScript.Shell;" ^
  "$s=$w.CreateShortcut('%STARTUP%\Servidor USF Covelo.lnk'); $s.TargetPath='%APP%\instalar\Iniciar-Servidor.bat'; $s.WorkingDirectory='%APP%'; $s.WindowStyle=7; $s.Save();" ^
  "$d=[Environment]::GetFolderPath('Desktop');" ^
  "$s=$w.CreateShortcut($d+'\Secretariado USF Covelo.lnk'); $s.TargetPath='%APP%\instalar\Abrir-Secretariado.bat'; $s.WorkingDirectory='%APP%'; $s.WindowStyle=7; $s.IconLocation='%APP%\favicon.ico'; $s.Save();" ^
  "$s=$w.CreateShortcut('%STARTUP%\Secretariado USF Covelo.lnk'); $s.TargetPath='%APP%\instalar\Abrir-Secretariado.bat'; $s.WorkingDirectory='%APP%'; $s.WindowStyle=7; $s.Save();"

rem 4) Iniciar agora
echo  [4/4] A iniciar o servidor e a consola do secretariado...
start "Servidor USF Covelo" /min "%APP%\instalar\Iniciar-Servidor.bat"
timeout /t 3 /nobreak >nul
call "%APP%\instalar\Abrir-Secretariado.bat"

echo.
echo  -----------------------------------------------------------
echo   Pronto. Anote o endereço deste computador para instalar o ecrã tátil:
echo.
echo     Nome do computador:  %COMPUTERNAME%
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do echo     Endereço IP:        %%a
echo.
echo   Peça aos serviços informáticos um IP fixo para este computador,
echo   para o ecrã tátil o encontrar sempre no mesmo endereço.
echo.
echo   Primeira vez: quando o navegador pedir, PERMITA o microfone
echo   (é usado para atender as chamadas do telefone com Braille).
echo  -----------------------------------------------------------
pause
