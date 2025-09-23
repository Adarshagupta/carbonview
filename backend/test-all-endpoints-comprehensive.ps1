# Comprehensive API and Blockchain Test Script
Write-Host "🚀 Starting Comprehensive API and Blockchain Testing..." -ForegroundColor Green
Write-Host "=================================================" -ForegroundColor Green

$baseUrl = "http://localhost:3000/api"
$results = @()
$totalTests = 0
$passedTests = 0

# Function to test an endpoint
function Test-Endpoint {
    param(
        [string]$url,
        [string]$method = "GET",
        [string]$description,
        [hashtable]$body = $null
    )
    
    $totalTests++
    Write-Host "`n🔍 Testing: $description" -ForegroundColor Yellow
    Write-Host "   URL: $url" -ForegroundColor Gray
    
    try {
        if ($method -eq "GET") {
            $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 10
        } else {
            $response = Invoke-WebRequest -Uri $url -Method $method -UseBasicParsing -TimeoutSec 10
        }
        
        if ($response.StatusCode -eq 200) {
            $passedTests++
            Write-Host "   ✅ PASS - Status: $($response.StatusCode)" -ForegroundColor Green
            $results += [PSCustomObject]@{
                Endpoint = $url
                Description = $description
                Status = "PASS"
                StatusCode = $response.StatusCode
                Error = ""
            }
        } else {
            Write-Host "   ❌ FAIL - Status: $($response.StatusCode)" -ForegroundColor Red
            $results += [PSCustomObject]@{
                Endpoint = $url
                Description = $description
                Status = "FAIL"
                StatusCode = $response.StatusCode
                Error = "Unexpected status code"
            }
        }
    } catch {
        Write-Host "   ❌ FAIL - Error: $($_.Exception.Message)" -ForegroundColor Red
        $results += [PSCustomObject]@{
            Endpoint = $url
            Description = $description
            Status = "FAIL"
            StatusCode = "ERROR"
            Error = $_.Exception.Message
        }
    }
}

# Test Health Endpoint
Test-Endpoint -url "$baseUrl/health" -description "Health Check"

# Test Blockchain Endpoints
Write-Host "`n🔗 Testing Blockchain Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/blockchain/status" -description "Blockchain Status"
Test-Endpoint -url "$baseUrl/blockchain/test-mint" -description "Blockchain Test Mint"
Test-Endpoint -url "$baseUrl/blockchain/test-burn" -description "Blockchain Test Burn"

# Test Auth Endpoints
Write-Host "`n🔐 Testing Auth Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/auth/register" -method "POST" -description "User Registration"
Test-Endpoint -url "$baseUrl/auth/login" -method "POST" -description "User Login"

# Test Users Endpoints
Write-Host "`n👥 Testing Users Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/users" -description "Get Users"
Test-Endpoint -url "$baseUrl/users/stats" -description "User Statistics"

# Test Registry Endpoints
Write-Host "`n📋 Testing Registry Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/registry/projects" -description "Get Registry Projects"
Test-Endpoint -url "$baseUrl/registry/stats" -description "Registry Statistics"

# Test Marketplace Endpoints
Write-Host "`n🏪 Testing Marketplace Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/marketplace/listings" -description "Get Marketplace Listings"
Test-Endpoint -url "$baseUrl/marketplace/stats" -description "Marketplace Statistics"

# Test Verification Endpoints
Write-Host "`n✅ Testing Verification Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/verification/requests" -description "Get Verification Requests"
Test-Endpoint -url "$baseUrl/verification/stats" -description "Verification Statistics"

# Test Tokenization Endpoints
Write-Host "`n🪙 Testing Tokenization Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/tokenization/requests" -description "Get Tokenization Requests"
Test-Endpoint -url "$baseUrl/tokenization/stats" -description "Tokenization Statistics"

# Test Emissions Endpoints
Write-Host "`n🌱 Testing Emissions Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/emissions/records" -description "Get Emissions Records"
Test-Endpoint -url "$baseUrl/emissions/stats" -description "Emissions Statistics"

# Test Retirement Endpoints
Write-Host "`n♻️ Testing Retirement Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/retirement/requests" -description "Get Retirement Requests"
Test-Endpoint -url "$baseUrl/retirement/stats" -description "Retirement Statistics"

# Test Audits Endpoints
Write-Host "`n🔍 Testing Audits Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/audits/requests" -description "Get Audit Requests"
Test-Endpoint -url "$baseUrl/audits/stats" -description "Audit Statistics"

# Test Certificates Endpoints
Write-Host "`n📜 Testing Certificates Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/certificates/templates" -description "Get Certificate Templates"
Test-Endpoint -url "$baseUrl/certificates/stats" -description "Certificate Statistics"

# Generate Results
Write-Host "`n📊 TEST RESULTS SUMMARY" -ForegroundColor Green
Write-Host "=====================" -ForegroundColor Green
Write-Host "Total Tests: $totalTests" -ForegroundColor White
Write-Host "Passed: $passedTests" -ForegroundColor Green
Write-Host "Failed: $($totalTests - $passedTests)" -ForegroundColor Red
Write-Host "Success Rate: $([math]::Round(($passedTests / $totalTests) * 100, 2))%" -ForegroundColor Yellow

# Save detailed results
$results | Export-Csv -Path "COMPREHENSIVE_TEST_RESULTS.csv" -NoTypeInformation
Write-Host "`n📄 Detailed results saved to: COMPREHENSIVE_TEST_RESULTS.csv" -ForegroundColor Cyan

# Generate markdown report
$markdownReport = @"
# 🚀 Comprehensive API and Blockchain Test Report

## 📊 Test Summary
- **Total Tests**: $totalTests
- **Passed**: $passedTests
- **Failed**: $($totalTests - $passedTests)
- **Success Rate**: $([math]::Round(($passedTests / $totalTests) * 100, 2))%

## 🔗 Blockchain Status
The blockchain service is configured with Infura Sepolia endpoint but requires:
1. Smart contract deployment
2. Contract address configuration
3. Private key setup

## 📋 Detailed Results

| Endpoint | Description | Status | Error |
|----------|-------------|--------|-------|
"@

foreach ($result in $results) {
    $markdownReport += "`n| $($result.Endpoint) | $($result.Description) | $($result.Status) | $($result.Error) |"
}

$markdownReport += @"

## 🎯 Next Steps
1. Deploy smart contracts to Sepolia testnet
2. Update contract addresses in .env file
3. Configure private key for transactions
4. Test blockchain functionality

## 🏆 Overall Grade
**Grade**: $(
    if (($passedTests / $totalTests) -ge 0.9) { "A+ (Excellent)" }
    elseif (($passedTests / $totalTests) -ge 0.8) { "A (Very Good)" }
    elseif (($passedTests / $totalTests) -ge 0.7) { "B+ (Good)" }
    elseif (($passedTests / $totalTests) -ge 0.6) { "B (Satisfactory)" }
    else { "C (Needs Improvement)" }
) - $([math]::Round(($passedTests / $totalTests) * 100, 2))% Success Rate
"@

Set-Content -Path "COMPREHENSIVE_TEST_REPORT.md" -Value $markdownReport -Encoding UTF8
Write-Host "📄 Markdown report saved to: COMPREHENSIVE_TEST_REPORT.md" -ForegroundColor Cyan

Write-Host "`n🎉 Testing Complete!" -ForegroundColor Green
