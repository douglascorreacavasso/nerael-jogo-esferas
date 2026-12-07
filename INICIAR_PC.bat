@echo off
chcp 65001 >nul
title NERAEL - Jogo das Esferas
cd /d "%~dp0"
where py >nul 2>nul && (py -3 ferramentas\servidor_pc.py & goto :fim)
where python >nul 2>nul && (python ferramentas\servidor_pc.py & goto :fim)
echo Python nao encontrado. Abrindo o jogo direto do disco (funciona, mas sem modo offline).
start "" "%~dp0index.html"
:fim
