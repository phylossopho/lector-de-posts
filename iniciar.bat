@echo off
setlocal
title Lector de posts
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo No se encontro Node.js.
  echo Instala Node.js 20.19+ o 22.12+ desde https://nodejs.org/ y vuelve a ejecutar este archivo.
  echo.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo.
  echo No se encontro npm. Reinstala Node.js incluyendo npm.
  echo.
  pause
  exit /b 1
)

set "NEED_INSTALL="
if not exist "node_modules" set "NEED_INSTALL=1"

if not defined NEED_INSTALL (
  rem node_modules puede venir de otro sistema (Linux/macOS) y las dependencias
  rem nativas de Vite (rolldown/lightningcss) no funcionan en Windows.
  node "node_modules\vite\bin\vite.js" --version >nul 2>nul
  if errorlevel 1 set "NEED_INSTALL=1"
)

if defined NEED_INSTALL (
  if exist "node_modules" (
    echo Las dependencias instaladas no son validas para este sistema.
    echo Reinstalando dependencias para Windows...
    rd /s /q "node_modules" >nul 2>nul
  ) else (
    echo Instalando dependencias por primera vez...
  )
  call npm install
  if errorlevel 1 (
    echo.
    echo No se pudieron instalar las dependencias.
    pause
    exit /b 1
  )
)

echo.
echo Iniciando el lector en http://127.0.0.1:5173 ...
echo Pulsa Ctrl+C en esta ventana para detenerlo.
echo.
start "" cmd /c "timeout /t 3 >nul & start http://127.0.0.1:5173"
call npm run dev -- --host 127.0.0.1 --port 5173

echo.
echo El servidor se ha detenido.
pause
