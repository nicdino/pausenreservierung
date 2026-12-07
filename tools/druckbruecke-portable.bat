@echo off
chcp 65001 >nul
title CaSa Druck-Bruecke
cd /d "%~dp0"
set "NODEDIR="
for /d %%D in ("%~dp0node-*") do if exist "%%D\node.exe" set "NODEDIR=%%D"
if defined NODEDIR (
  "%NODEDIR%\node.exe" druckbruecke.js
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
echo   2. unter Windows die Datei node-...-win-x64.zip laden (ZIP, nicht .msi)
echo   3. die ZIP entpacken und den ganzen Ordner node-...-win-x64
echo      neben diese Datei in den Ordner tools legen
echo   4. diese Datei druckbruecke-portable erneut doppelklicken
echo.
start https://nodejs.org/de/download
pause
