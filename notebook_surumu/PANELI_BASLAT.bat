@echo off
title EEG Canli Egitim Paneli (son deneme - 8010)
cd /d "%~dp0"
echo Panel aciliyor, ilk acilis yaklasik 1 dakika surer...
echo Tarayici kendiliginden acilir: http://127.0.0.1:8010
echo SUNUM BITENE KADAR BU PENCEREYI KAPATMAYIN.
python -c "import json;c=[''.join(h['source']) for h in json.load(open('web/sunucu.ipynb',encoding='utf-8'))['cells'] if h['cell_type']=='code'];g={'__name__':'__main__'};exec(c[0],g);exec(chr(10).join(c[1:]),g)" %*
echo.
echo Panel durdu. Yukarida hata varsa rehberdeki sorun tablosuna bakin.
pause
