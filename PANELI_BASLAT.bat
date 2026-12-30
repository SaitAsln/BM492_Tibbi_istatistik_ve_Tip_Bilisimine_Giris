@echo off
title EEG Canli Egitim Paneli
cd /d "%~dp0"
echo Panel aciliyor, ilk acilis yaklasik 1 dakika surer...
echo Tarayici kendiliginden acilir: http://127.0.0.1:8000
echo SUNUM BITENE KADAR BU PENCEREYI KAPATMAYIN.
python web\sunucu.py
echo.
echo Panel durdu. Yukarida hata varsa rehberdeki sorun tablosuna bakin.
pause
