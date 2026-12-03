@echo off
REM Teste le site AVEC la page admin et les avis (comme sur Netlify).
REM Il faut Node.js (https://nodejs.org, version LTS).
cd /d "%~dp0"
if not exist .env (echo ADMIN_MOT_DE_PASSE=test12345)>.env
if not exist node_modules call npm install
echo.
echo  Site      : http://localhost:8888
echo  Admin     : http://localhost:8888/admin.html   (mot de passe : voir le fichier .env)
echo  Ctrl + C pour arreter.
echo.
call npx -y netlify-cli dev
pause
