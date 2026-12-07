@echo off
chcp 65001 >nul
title CaSa Druck-Bruecke
cd /d "%~dp0"
set "NODEEXE="
rem node.exe irgendwo unter tools suchen (auch in verschachtelten Ordnern)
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
echo Es wurde kein Node gefunden.
echo Variante ohne Installation (ohne Admin-Passwort):
echo   1. https://nodejs.org/de/download oeffnen
echo   2. unter Windows die Standalone Binary (.zip) laden, x64
echo   3. die ZIP entpacken und den entpackten Ordner node-...-win-x64
echo      in diesen Ordner tools legen (node.exe darf auch tiefer liegen)
echo   4. diese Datei druckbruecke-portable erneut doppelklicken
echo.
start https://nodejs.org/de/download
pause
