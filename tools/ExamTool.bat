@echo off
chcp 65001 >nul
set PYTHONIOENCODING=utf-8
setlocal EnableDelayedExpansion
cd /d "%~dp0\.."

set PYCMD=uv run --with requests --with beautifulsoup4 --with pymupdf --with pillow python -u tools\exam_cli.py

:MENU
cls
echo ====================================================================
echo   CONG CU KHO DE TOAN • VAT LI • HOA HOC • TIENG ANH 12 (0 TOKEN AI)
echo ====================================================================
echo   [1] Xem thong ke kho de 4 mon hien tai
echo   [2] Chuan hoa tieu de dep, kiem toan 100%% ^& dong bo index + KPI
echo   [3] Tao thu muc keo-tha (tools\inbox\) ^& nhap toan bo file trong inbox
echo   [4] Nhap 1 file PDF/DOCX hoac 1 thu muc bat ky tren may
echo   [5] Nhap truc tiep tu 1 duong link Web / Google Drive / PDF / DOCX
echo   [6] Tu dong quet web da nguon bo sung de (math/physics/chemistry/english/all)
echo   [7] Day thay doi len GitHub Pages (git add + commit + push)
echo   [0] Thoat
echo ====================================================================
set /p CH="Chon chuc nang [0-7]: "

if "%CH%"=="0" goto END
if "%CH%"=="1" (
    %PYCMD% stats
    pause
    goto MENU
)
if "%CH%"=="2" (
    %PYCMD% audit --fix
    pause
    goto MENU
)
if "%CH%"=="3" (
    %PYCMD% init-inbox
    echo.
    echo Hay tha file .pdf / .docx vao tools\inbox\^<math^|physics^>\^<gk1^|ck1^|gk2^|ck2^|de-that^|thi-thu^>\
    echo Nhan phim bat ky de bat dau quet inbox...
    pause >nul
    %PYCMD% import --inbox
    pause
    goto MENU
)
if "%CH%"=="4" (
    set /p SUBJ="Chon mon (math / physics / chemistry / english): "
    set /p SUBC="Chon muc (gk1 / ck1 / gk2 / ck2 / de-that / thi-thu / auto): "
    set /p INP="Dan duong dan file PDF/DOCX hoac thu muc (bo dau ngoac kep neu co): "
    set INP=!INP:"=!
    %PYCMD% import --subject !SUBJ! --sub !SUBC! --input "!INP!"
    pause
    goto MENU
)
if "%CH%"=="5" (
    set /p SUBJ="Chon mon (math / physics / chemistry / english): "
    set /p SUBC="Chon muc (gk1 / ck1 / gk2 / ck2 / de-that / thi-thu / auto): "
    set /p U="Dan duong link Web / PDF / DOCX / Drive: "
    %PYCMD% url --subject !SUBJ! --sub !SUBC! --url "!U!"
    pause
    goto MENU
)
if "%CH%"=="6" (
    set /p SUBJ="Chon mon (math / physics / chemistry / english / all): "
    set /p SUBC="Chon muc (gk1 / ck1 / gk2 / ck2 / thi-thu / all): "
    set /p PGS="So trang quet moi nguon (mac dinh 5): "
    if "!PGS!"=="" set PGS=5
    %PYCMD% crawl --subject !SUBJ! --sub !SUBC! --pages !PGS!
    pause
    goto MENU
)
if "%CH%"=="7" (
    %PYCMD% audit --fix
    if errorlevel 1 (
        echo [LOI] Kiem toan phat hien loi, dung push!
        pause
        goto MENU
    )
    git add -A
    git commit -m "chore: update verified exam bank via zero-token ExamCLI"
    git push origin main
    pause
    goto MENU
)
goto MENU

:END
endlocal
