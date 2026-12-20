@echo off
chcp 65001 >nul
title CaSa Mondo-Server
cd /d "%~dp0"
set HOST=0.0.0.0
set PORT2=80
set "NODEEXE="
for /f "delims=" %%F in ('dir /b /s "%~dp0node.exe" 2^>nul') do set "NODEEXE=%%F"
if defined NODEEXE (
  "%NODEEXE%" druckbruecke.js
  pause
  exit /b
)
where node >nul 2>nul
if not errorlevel 1 (
  node druckbruecke.js
  pause
  exit /b
)
echo.
echo Es wurde kein Node gefunden. Siehe docs/drucker-einrichten.md, Schritt 1.
pause
