# PowerShell script to test all fixed APIs
Write-Host "🧪 Testing Fixed Carbon Credit Marketplace APIs" -ForegroundColor Green
Write-Host "=================================================" -ForegroundColor Green

$baseUrl = "http://localhost:3000/api"

# Test 1: Health Check
Write-Host "`n1. Testing Health API..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$baseUrl/health" -Method GET
    Write-Host "✅ Health API: WORKING" -ForegroundColor Green
    Write-Host "   Status: $($health.status)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Health API: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Users API (Fixed)
Write-Host "`n2. Testing Users API (Fixed)..." -ForegroundColor Yellow
try {
    $users = Invoke-RestMethod -Uri "$baseUrl/users" -Method GET
    Write-Host "✅ Users API: WORKING" -ForegroundColor Green
    Write-Host "   Total Users: $($users.data.users.Count)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Users API: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Audits API (Fixed Validation)
Write-Host "`n3. Testing Audits API (Fixed Validation)..." -ForegroundColor Yellow
try {
    $audits = Invoke-RestMethod -Uri "$baseUrl/audits" -Method GET
    Write-Host "✅ Audits GET API: WORKING" -ForegroundColor Green
    Write-Host "   Total Audits: $($audits.data.audits.Count)" -ForegroundColor Cyan
    
    # Test POST with fixed validation
    $auditData = @{
        auditType = "PROJECT_VALIDATION"
        entityId = "proj_test123"
        entityType = "PROJECT"
        title = "Test Solar Farm Audit"
        priority = "HIGH"
        requestedCompletionDate = "2024-12-31"
        auditCriteria = @(
            @{
                criterion = "Document Completeness"
                description = "All required documents present"
                weight = 8
                required = $true
            }
        )
    } | ConvertTo-Json -Depth 3
    
    $newAudit = Invoke-RestMethod -Uri "$baseUrl/audits" -Method POST -ContentType "application/json" -Body $auditData
    Write-Host "✅ Audits POST API: WORKING" -ForegroundColor Green
    Write-Host "   Created Audit ID: $($newAudit.data.id)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Audits API: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Emissions Calculator (Already Working)
Write-Host "`n4. Testing Emissions Calculator..." -ForegroundColor Yellow
try {
    $emissionData = @{
        activityType = "ELECTRICITY_CONSUMPTION"
        scope = "SCOPE_2"
        quantity = 15000
        unit = "kWh"
        country = "US"
    } | ConvertTo-Json
    
    $emission = Invoke-RestMethod -Uri "$baseUrl/emissions/calculate" -Method POST -ContentType "application/json" -Body $emissionData
    Write-Host "✅ Emissions Calculator: WORKING" -ForegroundColor Green
    Write-Host "   Calculated Emissions: $($emission.data.calculatedEmissions) kg CO2e" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Emissions Calculator: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Certificates Verification
Write-Host "`n5. Testing Certificate Verification..." -ForegroundColor Yellow
try {
    $certData = @{
        certificateIdentifier = "TEST-2024-123456-ABC"
    } | ConvertTo-Json
    
    $verification = Invoke-RestMethod -Uri "$baseUrl/certificates/verify" -Method POST -ContentType "application/json" -Body $certData
    Write-Host "✅ Certificate Verification: WORKING" -ForegroundColor Green
    Write-Host "   Verification Result: $($verification.data.verificationResult)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Certificate Verification: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Marketplace Listings
Write-Host "`n6. Testing Marketplace..." -ForegroundColor Yellow
try {
    $marketplace = Invoke-RestMethod -Uri "$baseUrl/marketplace/listings" -Method GET
    Write-Host "✅ Marketplace API: WORKING" -ForegroundColor Green
    Write-Host "   Total Listings: $($marketplace.data.listings.Count)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Marketplace API: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 7: Retirement Requests
Write-Host "`n7. Testing Retirement System..." -ForegroundColor Yellow
try {
    $retirement = Invoke-RestMethod -Uri "$baseUrl/retirement/requests" -Method GET
    Write-Host "✅ Retirement API: WORKING" -ForegroundColor Green
    Write-Host "   Total Requests: $($retirement.data.requests.Count)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Retirement API: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 API Testing Complete!" -ForegroundColor Green
Write-Host "=================================================" -ForegroundColor Green
