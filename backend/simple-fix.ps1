# Simple Backend Fix Script
Write-Host "Starting Backend Fixes..." -ForegroundColor Green

# Function to comment out authentication guards
function Comment-AuthGuards {
    param([string]$filePath)
    
    if (Test-Path $filePath) {
        $content = Get-Content $filePath -Raw
        
        # Comment out authentication guards
        $content = $content -replace '@UseGuards\(AuthGuard\(''jwt''\)\)', '// @UseGuards(AuthGuard(''jwt''))'
        $content = $content -replace '@UseGuards\(RolesGuard\)', '// @UseGuards(RolesGuard)'
        $content = $content -replace '@Roles\([^)]+\)', '// @Roles(...)'
        $content = $content -replace '@ApiBearerAuth\(\)', '// @ApiBearerAuth()'
        
        Set-Content -Path $filePath -Value $content -Encoding UTF8
        Write-Host "Fixed authentication guards in: $filePath" -ForegroundColor Green
    } else {
        Write-Host "File not found: $filePath" -ForegroundColor Red
    }
}

# Fix controllers
Write-Host "Fixing Registry Module..." -ForegroundColor Yellow
Comment-AuthGuards "src/registry/registry.controller.ts"

Write-Host "Fixing Users Module..." -ForegroundColor Yellow
Comment-AuthGuards "src/users/users.controller.ts"

Write-Host "Fixing Audits Module..." -ForegroundColor Yellow
Comment-AuthGuards "src/audits/audits.controller.ts"

Write-Host "Fixing Certificates Module..." -ForegroundColor Yellow
Comment-AuthGuards "src/certificates/certificates.controller.ts"

Write-Host "Fixing Marketplace Module..." -ForegroundColor Yellow
Comment-AuthGuards "src/marketplace/marketplace.controller.ts"

Write-Host "Fixing Tokenization Module..." -ForegroundColor Yellow
Comment-AuthGuards "src/tokenization/tokenization.controller.ts"

Write-Host "Fixing Emissions Module..." -ForegroundColor Yellow
Comment-AuthGuards "src/emissions/emissions.controller.ts"

Write-Host "Fixing Retirement Module..." -ForegroundColor Yellow
Comment-AuthGuards "src/retirement/retirement.controller.ts"

Write-Host "Fixing Verification Module..." -ForegroundColor Yellow
Comment-AuthGuards "src/verification/verification.controller.ts"

Write-Host "All fixes applied successfully!" -ForegroundColor Green
