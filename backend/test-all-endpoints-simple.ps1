# Comprehensive API and Blockchain Test Script
Write-Host "Starting Comprehensive API and Blockchain Testing..." -ForegroundColor Green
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
        [string]$description
    )
    
    $totalTests++
    Write-Host "`nTesting: $description" -ForegroundColor Yellow
    Write-Host "   URL: $url" -ForegroundColor Gray
    
    try {
        if ($method -eq "GET") {
            $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 10
        } else {
            $response = Invoke-WebRequest -Uri $url -Method $method -UseBasicParsing -TimeoutSec 10
        }
        
        if ($response.StatusCode -eq 200) {
            $passedTests++
            Write-Host "   PASS - Status: $($response.StatusCode)" -ForegroundColor Green
            $results += [PSCustomObject]@{
                Endpoint = $url
                Description = $description
                Status = "PASS"
                StatusCode = $response.StatusCode
                Error = ""
            }
        } else {
            Write-Host "   FAIL - Status: $($response.StatusCode)" -ForegroundColor Red
            $results += [PSCustomObject]@{
                Endpoint = $url
                Description = $description
                Status = "FAIL"
                StatusCode = $response.StatusCode
                Error = "Unexpected status code"
            }
        }
    } catch {
        Write-Host "   FAIL - Error: $($_.Exception.Message)" -ForegroundColor Red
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
Write-Host "`nTesting Blockchain Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/blockchain/status" -description "Blockchain Status"
Test-Endpoint -url "$baseUrl/blockchain/test-mint" -description "Blockchain Test Mint"
Test-Endpoint -url "$baseUrl/blockchain/test-burn" -description "Blockchain Test Burn"

# Test Auth Endpoints
Write-Host "`nTesting Auth Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/auth/register" -method "POST" -description "User Registration"
Test-Endpoint -url "$baseUrl/auth/login" -method "POST" -description "User Login"

# Test Users Endpoints
Write-Host "`nTesting Users Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/users" -description "Get Users"
Test-Endpoint -url "$baseUrl/users/stats" -description "User Statistics"

# Test Registry Endpoints
Write-Host "`nTesting Registry Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/registry/projects" -description "Get Registry Projects"
Test-Endpoint -url "$baseUrl/registry/stats" -description "Registry Statistics"

# Test Marketplace Endpoints
Write-Host "`nTesting Marketplace Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/marketplace/listings" -description "Get Marketplace Listings"
Test-Endpoint -url "$baseUrl/marketplace/stats" -description "Marketplace Statistics"

# Test Verification Endpoints
Write-Host "`nTesting Verification Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/verification/requests" -description "Get Verification Requests"
Test-Endpoint -url "$baseUrl/verification/stats" -description "Verification Statistics"

# Test Tokenization Endpoints
Write-Host "`nTesting Tokenization Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/tokenization/requests" -description "Get Tokenization Requests"
Test-Endpoint -url "$baseUrl/tokenization/stats" -description "Tokenization Statistics"

# Test Emissions Endpoints
Write-Host "`nTesting Emissions Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/emissions/records" -description "Get Emissions Records"
Test-Endpoint -url "$baseUrl/emissions/stats" -description "Emissions Statistics"

# Test Retirement Endpoints
Write-Host "`nTesting Retirement Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/retirement/requests" -description "Get Retirement Requests"
Test-Endpoint -url "$baseUrl/retirement/stats" -description "Retirement Statistics"

# Test Audits Endpoints
Write-Host "`nTesting Audits Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/audits/requests" -description "Get Audit Requests"
Test-Endpoint -url "$baseUrl/audits/stats" -description "Audit Statistics"

# Test Certificates Endpoints
Write-Host "`nTesting Certificates Endpoints..." -ForegroundColor Cyan
Test-Endpoint -url "$baseUrl/certificates/templates" -description "Get Certificate Templates"
Test-Endpoint -url "$baseUrl/certificates/stats" -description "Certificate Statistics"

# Generate Results
Write-Host "`nTEST RESULTS SUMMARY" -ForegroundColor Green
Write-Host "=====================" -ForegroundColor Green
Write-Host "Total Tests: $totalTests" -ForegroundColor White
Write-Host "Passed: $passedTests" -ForegroundColor Green
Write-Host "Failed: $($totalTests - $passedTests)" -ForegroundColor Red
Write-Host "Success Rate: $([math]::Round(($passedTests / $totalTests) * 100, 2))%" -ForegroundColor Yellow

# Save detailed results
$results | Export-Csv -Path "COMPREHENSIVE_TEST_RESULTS.csv" -NoTypeInformation
Write-Host "`nDetailed results saved to: COMPREHENSIVE_TEST_RESULTS.csv" -ForegroundColor Cyan

Write-Host "`nTesting Complete!" -ForegroundColor Green
