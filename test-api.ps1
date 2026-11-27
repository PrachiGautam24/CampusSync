# Test CampusSync API

Write-Host "🧪 Testing CampusSync Backend API" -ForegroundColor Cyan
Write-Host ""

# Test 1: Health Check
Write-Host "1️⃣ Testing Health Check..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost:5000/api/health" -Method Get
    Write-Host "✅ Health Check: " -NoNewline -ForegroundColor Green
    Write-Host $health.message -ForegroundColor White
} catch {
    Write-Host "❌ Health Check Failed" -ForegroundColor Red
}

Write-Host ""

# Test 2: Login
Write-Host "2️⃣ Testing Login..." -ForegroundColor Yellow
$loginData = @{
    email = "prachi@mru.edu.in"
    password = "demo123"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -Body $loginData -ContentType "application/json"
    Write-Host "✅ Login Successful!" -ForegroundColor Green
    Write-Host "   User: $($response.user.name)" -ForegroundColor White
    Write-Host "   Email: $($response.user.email)" -ForegroundColor White
    Write-Host "   Role: $($response.user.role)" -ForegroundColor White
    
    $token = $response.token
    Write-Host ""
    Write-Host "🔑 Token: $($token.Substring(0, 20))..." -ForegroundColor Cyan
    
    # Test 3: Get Rooms
    Write-Host ""
    Write-Host "3️⃣ Testing Get Rooms..." -ForegroundColor Yellow
    $rooms = Invoke-RestMethod -Uri "http://localhost:5000/api/rooms" -Method Get
    Write-Host "✅ Found $($rooms.count) rooms" -ForegroundColor Green
    
    # Test 4: Get My Bookings (requires auth)
    Write-Host ""
    Write-Host "4️⃣ Testing Get Bookings (with auth)..." -ForegroundColor Yellow
    $headers = @{
        Authorization = "Bearer $token"
    }
    $bookings = Invoke-RestMethod -Uri "http://localhost:5000/api/bookings" -Method Get -Headers $headers
    Write-Host "✅ Found $($bookings.count) bookings" -ForegroundColor Green
    
    # Test 5: Get Activities
    Write-Host ""
    Write-Host "5️⃣ Testing Get Activities..." -ForegroundColor Yellow
    $activities = Invoke-RestMethod -Uri "http://localhost:5000/api/activities" -Method Get
    Write-Host "✅ Found $($activities.count) activities" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "🎉 All tests passed! Backend is working correctly!" -ForegroundColor Green
    
} catch {
    Write-Host "❌ Test Failed: $($_.Exception.Message)" -ForegroundColor Red
}
