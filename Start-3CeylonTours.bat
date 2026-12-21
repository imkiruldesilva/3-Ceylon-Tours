@echo off
title 3 Ceylon Tours - Local Website Server
cd /d "%~dp0"
echo Starting 3 Ceylon Tours server on http://localhost:3001 ...
start "" http://localhost:3001
node server/index.js
pause
