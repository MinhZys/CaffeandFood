@echo off
setlocal
set "ROOT=%~dp0.."

:menu
cls
echo ============================================
echo       Caffe^&Food - Run a service
echo ============================================
echo 1. Start MySQL (Docker)
echo 2. Service Discovery - Eureka (8761)
echo 3. API Gateway (8080)
echo 4. Auth Service (8081)
echo 5. Menu Service (8082)
echo 6. Order Service (8083)
echo 7. Payment Service (8084)
echo 8. Inventory Service (8085)
echo 9. Report Service (8086)
echo F. Frontend (5173)
echo Q. Quit
echo.
choice /c 123456789FQ /n /m "Select a service: "

if errorlevel 11 goto :eof
if errorlevel 10 goto frontend
if errorlevel 9 goto report
if errorlevel 8 goto inventory
if errorlevel 7 goto payment
if errorlevel 6 goto order
if errorlevel 5 goto menuService
if errorlevel 4 goto auth
if errorlevel 3 goto gateway
if errorlevel 2 goto discovery
if errorlevel 1 goto mysql

:mysql
docker compose -f "%ROOT%\docker-compose.yml" up -d mysql
pause
goto menu

:discovery
start "Caffe&Food - Service Discovery" /D "%ROOT%\service-discovery" cmd /k ".\mvnw.cmd spring-boot:run"
goto menu

:gateway
start "Caffe&Food - API Gateway" /D "%ROOT%\api-gateway" cmd /k ".\mvnw.cmd spring-boot:run"
goto menu

:auth
start "Caffe&Food - Auth Service" /D "%ROOT%\auth-service" cmd /k ".\mvnw.cmd spring-boot:run"
goto menu

:menuService
start "Caffe&Food - Menu Service" /D "%ROOT%\menu-service" cmd /k ".\mvnw.cmd spring-boot:run"
goto menu

:order
start "Caffe&Food - Order Service" /D "%ROOT%\order-service" cmd /k ".\mvnw.cmd spring-boot:run"
goto menu

:payment
start "Caffe&Food - Payment Service" /D "%ROOT%\payment-service" cmd /k ".\mvnw.cmd spring-boot:run"
goto menu

:inventory
start "Caffe&Food - Inventory Service" /D "%ROOT%\inventory-service" cmd /k ".\mvnw.cmd spring-boot:run"
goto menu

:report
start "Caffe&Food - Report Service" /D "%ROOT%\report-service" cmd /k ".\mvnw.cmd spring-boot:run"
goto menu

:frontend
start "Caffe&Food - Frontend" /D "%ROOT%\frontend" cmd /k "npm run dev"
goto menu
