@echo off
setlocal
set "PATH=C:\Program Files\nodejs;%PATH%"
cd /d "%~dp0"

echo Demarrage du serveur (frontend + backend)...
start "Audio Visualizer - Serveur (fermer cette fenetre pour arreter)" cmd /k npm run dev

echo Ouverture du navigateur...
timeout /t 3 /nobreak >nul
start "" http://localhost:3000

endlocal
