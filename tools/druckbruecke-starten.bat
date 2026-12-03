@echo off
chcp 65001 >nul
title CaSa Druck-Bruecke
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js fehlt noch. Bitte einmal installieren: https://nodejs.org  (LTS, alles mit Weiter bestaetigen)
  start https://nodejs.org/de/download
  pause
  exit /b
)
node druckbruecke.js
pause
