@echo off
setlocal
set "PATH=C:\Program Files\nodejs;%PATH%"
cd /d "%~dp0"

echo Construction de la version de production (sans rechargement a chaud) puis demarrage...
start "Audio Visualizer - Serveur ENREGISTREMENT (fermer cette fenetre pour arreter)" cmd /k npm run record

echo Ouverture du navigateur (apres la construction, ça peut prendre quelques secondes de plus)...
timeout /t 15 /nobreak >nul
start "" http://localhost:4173

endlocal
