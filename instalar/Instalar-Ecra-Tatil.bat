@echo off
chcp 65001 >nul
title Instalar - ecrã tátil (USF Covelo)
setlocal
rem ---------------------------------------------------------------
rem  Teclas do telefone físico (teclado Braille e auscultador).
rem  Deixe em branco para usar as teclas padrão: 0-9, * , # , A = Ajuda, espaço/F9 = pegar ou pousar.
rem  Exemplo: set "TECLAS=gancho:F9,ajuda:F10,asterisco:NumpadMultiply,cardinal:NumpadEnter"
set "TECLAS="
rem  Função deste ecrã: ecra (ecrã tátil dos utentes) ou sala (ecrã da sala de espera)
set "FUNCAO=%~1"
if "%FUNCAO%"=="" set "FUNCAO=ecra"
rem ---------------------------------------------------------------
echo.
echo  ===========================================================
echo   Atendimento Acessível USF Covelo - instalar o ecrã "%FUNCAO%"
echo  ===========================================================
echo.
echo  Instale primeiro o computador do secretariado e anote o nome ou o IP dele.
echo.
set /p "HOST=Nome ou IP do computador do secretariado (ex.: 192.168.1.20): "
if "%HOST%"=="" (echo Tem de indicar o computador do secretariado. & pause & exit /b 1)
set "ORIGEM=http://%HOST%:8080"
set "URL=%ORIGEM%/"
if not "%TECLAS%"=="" set "URL=%URL%?teclas=%TECLAS%"
set "URL=%URL%#%FUNCAO%"

echo.
echo  A verificar a ligação a %ORIGEM% ...
powershell -NoProfile -Command "try { (Invoke-WebRequest -UseBasicParsing -TimeoutSec 4 '%ORIGEM%/api/estado') | Out-Null; exit 0 } catch { exit 1 }"
if errorlevel 1 (
  echo  AVISO: não foi possível ligar. Confirme que o computador do secretariado está ligado,
  echo  com o servidor a correr, e que a porta 8080 está aberta na firewall. A instalação continua.
) else (
  echo  Ligação OK.
)

call :browser
set "PERFIL=%LocalAppData%\AtendimentoUSFCovelo\perfil-%FUNCAO%"
set "ARGS=--kiosk %URL% --edge-kiosk-type=fullscreen --no-first-run --user-data-dir="%PERFIL%" --unsafely-treat-insecure-origin-as-secure=%ORIGEM% --autoplay-policy=no-user-gesture-required --use-fake-ui-for-media-stream --disable-pinch --overscroll-history-navigation=0"

set "LANCAR=%LocalAppData%\AtendimentoUSFCovelo\Abrir-%FUNCAO%.bat"
if not exist "%LocalAppData%\AtendimentoUSFCovelo" mkdir "%LocalAppData%\AtendimentoUSFCovelo"
(
  echo @echo off
  echo rem Abre o ecrã %FUNCAO% em modo quiosque. Se o navegador fechar, volta a abrir.
  echo :loop
  echo start "" /wait "%BROWSER%" %ARGS%
  echo timeout /t 3 /nobreak ^>nul
  echo goto loop
) > "%LANCAR%"

set "STARTUP=%AppData%\Microsoft\Windows\Start Menu\Programs\Startup"
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$w=New-Object -ComObject WScript.Shell; $s=$w.CreateShortcut('%STARTUP%\USF Covelo %FUNCAO%.lnk'); $s.TargetPath='%LANCAR%'; $s.WindowStyle=7; $s.Save();"

echo.
echo  -----------------------------------------------------------
echo   Pronto. O ecrã abre sozinho sempre que o Windows arranca,
echo   em ecrã inteiro e sem barra do navegador.
echo.
echo   Na primeira vez, um funcionário entra com o código do ecrã tátil.
echo   Para sair (funcionários): 5 toques no logótipo do ecrã + código.
echo   Para fechar o navegador: Alt+F4 ^(volta a abrir após 3 segundos^);
echo   para parar de vez, remova o atalho "USF Covelo %FUNCAO%" do Arranque.
echo  -----------------------------------------------------------
echo.
choice /m "Abrir o ecrã agora"
if errorlevel 2 exit /b 0
start "" /min "%LANCAR%"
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
