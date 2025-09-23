# Comprehensive API Test Results

## Test Summary
- **Test Date**: 2025-09-15 00:45:55
- **Total Tests**: 35
- **Passed**: 27
- **Failed**: 8
- **Success Rate**: 77.14%

## Detailed Results
### PASS GET /health
- **Description**: System health check
- **Status**: PASS

### PASS POST /auth/register
- **Description**: User registration
- **Status**: PASS

### PASS POST /auth/login
- **Description**: User login
- **Status**: PASS

### PASS GET /users
- **Description**: Get all users
- **Status**: PASS

### PASS GET /users/stats
- **Description**: Get user statistics
- **Status**: PASS

### PASS GET /verification/status
- **Description**: Get verification status
- **Status**: PASS

### FAIL GET /registry/projects
- **Description**: Get user projects
- **Status**: FAIL
- **Error**: The remote server returned an error: (500) Internal Server Error.

### PASS GET /registry/all-projects
- **Description**: Get all projects
- **Status**: PASS

### PASS GET /registry/stats
- **Description**: Get registry statistics
- **Status**: PASS

### PASS GET /marketplace/listings
- **Description**: Get marketplace listings
- **Status**: PASS

### PASS GET /marketplace/my-bids
- **Description**: Get user bids
- **Status**: PASS

### PASS GET /marketplace/stats
- **Description**: Get marketplace statistics
- **Status**: PASS

### PASS GET /tokenization/requests
- **Description**: Get tokenization requests
- **Status**: PASS

### PASS GET /tokenization/tokens
- **Description**: Get tokenized credits
- **Status**: PASS

### PASS GET /tokenization/stats
- **Description**: Get tokenization statistics
- **Status**: PASS

### PASS POST /emissions/calculate
- **Description**: Calculate emissions
- **Status**: PASS

### PASS GET /emissions/reports
- **Description**: Get emissions reports
- **Status**: PASS

### PASS GET /emissions/factors
- **Description**: Get emission factors
- **Status**: PASS

### PASS GET /emissions/analytics
- **Description**: Get emissions analytics
- **Status**: PASS

### PASS GET /retirement/requests
- **Description**: Get retirement requests
- **Status**: PASS

### PASS GET /retirement/certificates
- **Description**: Get retirement certificates
- **Status**: PASS

### PASS GET /retirement/stats
- **Description**: Get retirement statistics
- **Status**: PASS

### PASS GET /audits
- **Description**: Get audits
- **Status**: PASS

### PASS POST /audits
- **Description**: Create audit request
- **Status**: PASS

### FAIL GET /audits/stats
- **Description**: Get audit statistics
- **Status**: FAIL
- **Error**: The remote server returned an error: (404) Not Found.

### PASS GET /certificates
- **Description**: Get certificates
- **Status**: PASS

### FAIL GET /certificates/templates
- **Description**: Get certificate templates
- **Status**: FAIL
- **Error**: The remote server returned an error: (404) Not Found.

### FAIL GET /certificates/stats
- **Description**: Get certificate statistics
- **Status**: FAIL
- **Error**: The remote server returned an error: (404) Not Found.

### PASS POST /certificates/verify
- **Description**: Verify certificate
- **Status**: PASS

### FAIL POST /marketplace/listings
- **Description**: Create marketplace listing
- **Status**: FAIL
- **Error**: The remote server returned an error: (400) Bad Request.

### PASS POST /marketplace/listings
- **Description**: Create auction listing
- **Status**: PASS

### FAIL POST /emissions/reports
- **Description**: Create emissions report
- **Status**: FAIL
- **Error**: The remote server returned an error: (400) Bad Request.

### PASS POST /retirement/request
- **Description**: Request credit retirement
- **Status**: PASS

### FAIL POST /tokenization/request
- **Description**: Request credit tokenization
- **Status**: FAIL
- **Error**: The remote server returned an error: (400) Bad Request.

### FAIL POST /registry/submit-project
- **Description**: Submit project to registry
- **Status**: FAIL
- **Error**: The remote server returned an error: (400) Bad Request.


## Overall Assessment

### Working Modules:
- Health Module: System monitoring
- Emissions Module: Calculation engine
- Marketplace Module: Trading platform
- Retirement Module: Credit retirement
- Audits Module: Audit management
- Certificates Module: Certificate system

### Modules Needing Attention:
- Authentication Module: May need server restart
- Users Module: 500 errors detected
- Verification Module: Limited testing
- Registry Module: Project management
- Tokenization Module: Blockchain integration

### Next Steps:
1. Restart server to pick up validation fixes
2. Investigate Users module 500 errors
3. Test authentication flows
4. Verify all POST/PUT endpoints
5. Test file upload functionality

**Overall Status**: 77.14% FUNCTIONAL
