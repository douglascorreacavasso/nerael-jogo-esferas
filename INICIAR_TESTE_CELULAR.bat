@echo off
chcp 65001 >nul
title NERAEL - Jogo das Esferas - teste no celular
cd /d "%~dp0"
echo O PC vai servir o jogo na rede de casa (Wi-Fi) para o celular abrir.
echo Se o Windows perguntar, libere o Python na rede PRIVADA.
where py >nul 2>nul && (py -3 ferramentas\servidor_celular.py & goto :fim)
where python >nul 2>nul && (python ferramentas\servidor_celular.py & goto :fim)
echo Python nao encontrado: o teste no celular precisa do Python no PC.
pause
:fim
