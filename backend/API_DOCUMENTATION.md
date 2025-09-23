# Carbon Credit Marketplace - Complete API Documentation

## 🚀 Overview

This is a comprehensive REST API for a registry-based blockchain carbon credit marketplace. The API provides complete functionality for project developers, buyers, auditors, and platform administrators.

**Base URL:** `http://localhost:3000/api`  
**API Version:** v1  
**Authentication:** Bearer JWT Token  

## 📋 Table of Contents

1. [Authentication APIs](#authentication-apis)
2. [User Management APIs](#user-management-apis)
3. [Registry Project APIs](#registry-project-apis)
4. [Marketplace APIs](#marketplace-apis)
5. [Tokenization APIs](#tokenization-apis)
6. [Emissions Reporting APIs](#emissions-reporting-apis)
7. [Retirement APIs](#retirement-apis)
8. [Audit APIs](#audit-apis)
9. [Certificate APIs](#certificate-apis)
10. [Verification APIs](#verification-apis)

---

## 🔐 Authentication APIs

### Register User
**POST** `/auth/register`

Register a new user account with role selection.

**Request Body:**
```json
{
  "email": "developer@greenenergy.com",
  "password": "SecurePass123!",
  "role": "PROJECT_DEVELOPER",
  "companyDetails": {
    "companyName": "Green Energy Solutions Ltd",
    "businessType": "CORPORATION",
    "industry": "Renewable Energy",
    "website": "https://greenenergy.com"
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "developer@greenenergy.com",
      "role": "PROJECT_DEVELOPER",
      "verificationStatus": "UNVERIFIED",
      "verificationLevel": "BASIC",
      "walletAddress": null,
      "createdAt": "2024-01-15T10:30:00Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Available Roles:**
- `PROJECT_DEVELOPER` - Can submit projects and manage credits
- `COMPANY_BUYER` - Can purchase and retire credits
- `AUDITOR` - Can verify emissions and retirement requests
- `PLATFORM_ADMIN` - Full platform access
- `VERIFICATION_OFFICER` - Can verify users and documents

### Login User
**POST** `/auth/login`

Authenticate user and return JWT tokens.

**Request Body:**
```json
{
  "email": "developer@greenenergy.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "developer@greenenergy.com",
      "role": "PROJECT_DEVELOPER",
      "verificationStatus": "VERIFIED",
      "verificationLevel": "ENHANCED",
      "walletAddress": "0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1",
      "createdAt": "2024-01-15T10:30:00Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Get User Profile
**GET** `/auth/profile`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "developer@greenenergy.com",
    "role": "PROJECT_DEVELOPER",
    "verificationStatus": "VERIFIED",
    "verificationLevel": "ENHANCED",
    "walletAddress": "0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

### Refresh Token
**POST** `/auth/refresh`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Logout
**POST** `/auth/logout`

**Headers:** `Authorization: Bearer <token>`

---

## 👥 User Management APIs

### Get Current User Profile
**GET** `/users/me`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "developer@greenenergy.com",
    "role": "PROJECT_DEVELOPER",
    "verificationStatus": "VERIFIED",
    "verificationLevel": "ENHANCED",
    "walletAddress": "0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1",
    "companyDetails": {
      "companyName": "Green Energy Solutions Ltd",
      "businessType": "CORPORATION"
    },
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-20T15:45:00Z"
  }
}
```

### Update User Profile
**PUT** `/users/me`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "walletAddress": "0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1",
  "companyDetails": {
    "companyName": "Updated Company Name",
    "website": "https://newwebsite.com"
  }
}
```

### Get All Users (Admin Only)
**GET** `/users?page=1&limit=10&role=PROJECT_DEVELOPER`

**Headers:** `Authorization: Bearer <token>`  
**Required Role:** `PLATFORM_ADMIN` or `VERIFICATION_OFFICER`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `role` (optional): Filter by user role

### Get User Statistics (Admin Only)
**GET** `/users/stats`

**Headers:** `Authorization: Bearer <token>`  
**Required Role:** `PLATFORM_ADMIN`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalUsers": 1250,
    "activeUsers": 1180,
    "verifiedUsers": 980,
    "usersByRole": {
      "PROJECT_DEVELOPER": 450,
      "COMPANY_BUYER": 600,
      "AUDITOR": 15,
      "PLATFORM_ADMIN": 5
    },
    "recentRegistrations": 85
  }
}
```

---

## 🏭 Registry Project APIs

### Submit Project
**POST** `/registry/submit-project`

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Required Role:** `PROJECT_DEVELOPER`

**Form Data:**
```
projectName: "Solar Farm Maharashtra"
projectType: "SOLAR"
registryType: "VERRA"
registryProjectId: "VCS-001-2024"
totalCreditsIssued: 150000
vintageYear: 2024
issuanceDate: "2024-01-15"
methodology: "ACM0002"
projectDescription: "Large scale solar farm in Maharashtra"
location: {"country": "India", "state": "Maharashtra", "coordinates": {"lat": 19.0760, "lng": 72.8777}}
documentNames: ["VCS Certificate.pdf", "Project Design Document.pdf"]
documents: [file1.pdf, file2.pdf]
```

**Response (201):**
```json
{
  "success": true,
  "message": "Project submitted successfully",
  "data": {
    "project": {
      "id": "uuid",
      "projectName": "Solar Farm Maharashtra",
      "projectType": "SOLAR",
      "registryType": "VERRA",
      "registryProjectId": "VCS-001-2024",
      "totalCreditsIssued": 150000,
      "validationStatus": "PENDING",
      "createdAt": "2024-01-15T10:30:00Z"
    },
    "documents": [
      {
        "id": "uuid",
        "documentName": "VCS Certificate.pdf",
        "documentHash": "QmXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXx",
        "validationStatus": "PENDING"
      }
    ]
  }
}
```

### Get User Projects
**GET** `/registry/projects?page=1&limit=10`

**Headers:** `Authorization: Bearer <token>`  
**Required Role:** `PROJECT_DEVELOPER`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "projects": [
      {
        "id": "uuid",
        "projectName": "Solar Farm Maharashtra",
        "projectType": "SOLAR",
        "registryType": "VERRA",
        "registryProjectId": "VCS-001-2024",
        "totalCreditsIssued": 150000,
        "creditsAvailableForTokenization": 150000,
        "validationStatus": "VALIDATED",
        "validationNotes": "All documents verified",
        "createdAt": "2024-01-15T10:30:00Z",
        "registryDocuments": [
          {
            "id": "uuid",
            "documentName": "VCS Certificate.pdf",
            "validationStatus": "VERIFIED"
          }
        ],
        "tokenizedCredits": [
          {
            "id": "uuid",
            "tokenQuantity": 50000,
            "status": "MINTED"
          }
        ]
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 45,
      "itemsPerPage": 10
    }
  }
}
```

### Get All Projects (Admin Only)
**GET** `/registry/all-projects?page=1&limit=10&validationStatus=PENDING&projectType=SOLAR`

**Headers:** `Authorization: Bearer <token>`  
**Required Role:** `PLATFORM_ADMIN` or `VERIFICATION_OFFICER`

**Query Parameters:**
- `page` (optional): Page number
- `limit` (optional): Items per page
- `validationStatus` (optional): Filter by validation status
- `projectType` (optional): Filter by project type
- `registryType` (optional): Filter by registry type

### Get Project Details
**GET** `/registry/projects/{id}`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "projectName": "Solar Farm Maharashtra",
    "projectType": "SOLAR",
    "registryType": "VERRA",
    "registryProjectId": "VCS-001-2024",
    "totalCreditsIssued": 150000,
    "creditsAvailableForTokenization": 100000,
    "vintageYear": 2024,
    "issuanceDate": "2024-01-15T00:00:00Z",
    "methodology": "ACM0002",
    "projectDescription": "Large scale solar farm in Maharashtra",
    "location": {
      "country": "India",
      "state": "Maharashtra",
      "coordinates": {"lat": 19.0760, "lng": 72.8777}
    },
    "validationStatus": "VALIDATED",
    "validationNotes": "All documents verified",
    "developer": {
      "id": "uuid",
      "email": "developer@greenenergy.com",
      "companyDetails": {
        "companyName": "Green Energy Solutions Ltd"
      }
    },
    "registryDocuments": [
      {
        "id": "uuid",
        "documentType": "ISSUANCE_CERTIFICATE",
        "documentName": "VCS Certificate.pdf",
        "documentHash": "QmXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXx",
        "validationStatus": "VERIFIED",
        "uploadDate": "2024-01-15T10:30:00Z"
      }
    ],
    "tokenizedCredits": [],
    "lifecycleEvents": []
  }
}
```

### Validate Project (Admin Only)
**PUT** `/registry/projects/{id}/validate`

**Headers:** `Authorization: Bearer <token>`  
**Required Role:** `PLATFORM_ADMIN` or `VERIFICATION_OFFICER`

**Request Body:**
```json
{
  "status": "VALIDATED",
  "notes": "All documents verified. Project meets registry standards."
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Project validation updated",
  "data": {
    "id": "uuid",
    "validationStatus": "VALIDATED",
    "validationNotes": "All documents verified. Project meets registry standards.",
    "updatedAt": "2024-01-20T15:45:00Z"
  }
}
```

### Get Registry Statistics (Admin Only)
**GET** `/registry/stats`

**Headers:** `Authorization: Bearer <token>`  
**Required Role:** `PLATFORM_ADMIN` or `VERIFICATION_OFFICER`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalProjects": 250,
    "pendingValidation": 15,
    "validatedProjects": 220,
    "rejectedProjects": 15,
    "projectsByType": {
      "SOLAR": 120,
      "WIND": 80,
      "FOREST": 30,
      "MANGROVE": 20
    },
    "projectsByRegistry": {
      "VERRA": 180,
      "GOLD_STANDARD": 50,
      "GOVERNMENT": 20
    },
    "totalCreditsIssued": 25000000
  }
}
```

---

## 🏪 Marketplace APIs

### Create Listing
**POST** `/marketplace/listings`

**Headers:** `Authorization: Bearer <token>`  
**Required Role:** `PROJECT_DEVELOPER` or `COMPANY_BUYER`

**Request Body:**
```json
{
  "tokenizedCreditId": "uuid",
  "pricePerCredit": 25.50,
  "currency": "USD",
  "quantityAvailable": 1000,
  "expiryDate": "2024-12-31",
  "listingMetadata": {
    "description": "High-quality solar credits from Maharashtra",
    "certifications": ["VCS", "Climate Bonds"]
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Listing created successfully",
  "data": {
    "id": "uuid",
    "tokenizedCreditId": "uuid",
    "sellerId": "uuid",
    "pricePerCredit": 25.50,
    "currency": "USD",
    "quantityAvailable": 1000,
    "status": "ACTIVE",
    "listingDate": "2024-01-20T10:30:00Z",
    "tokenizedCredit": {
      "registryProject": {
        "projectName": "Solar Farm Maharashtra",
        "projectType": "SOLAR",
        "vintageYear": 2024
      }
    }
  }
}
```

### Get Marketplace Listings
**GET** `/marketplace/listings?page=1&limit=10&projectType=SOLAR`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `page` (optional): Page number
- `limit` (optional): Items per page
- `projectType` (optional): Filter by project type

**Response (200):**
```json
{
  "success": true,
  "data": {
    "listings": [
      {
        "id": "uuid",
        "pricePerCredit": 25.50,
        "currency": "USD",
        "quantityAvailable": 1000,
        "status": "ACTIVE",
        "listingDate": "2024-01-20T10:30:00Z",
        "tokenizedCredit": {
          "registryProject": {
            "projectName": "Solar Farm Maharashtra",
            "projectType": "SOLAR",
            "registryType": "VERRA",
            "vintageYear": 2024,
            "location": {
              "country": "India",
              "state": "Maharashtra"
            }
          }
        },
        "seller": {
          "id": "uuid",
          "email": "developer@greenenergy.com",
          "companyDetails": {
            "companyName": "Green Energy Solutions Ltd"
          }
        }
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 8,
      "totalItems": 75,
      "itemsPerPage": 10
    }
  }
}
```

### Purchase Credits
**POST** `/marketplace/purchase/{listingId}`

**Headers:** `Authorization: Bearer <token>`  
**Required Role:** `COMPANY_BUYER`

**Request Body:**
```json
{
  "quantity": 500
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Purchase initiated successfully",
  "data": {
    "id": "uuid",
    "buyerId": "uuid",
    "sellerId": "uuid",
    "tokenizedCreditId": "uuid",
    "listingId": "uuid",
    "quantityPurchased": 500,
    "pricePerCredit": 25.50,
    "totalAmount": 12750,
    "currency": "USD",
    "status": "PENDING",
    "purchaseDate": "2024-01-20T15:30:00Z"
  }
}
```

---

## 🔗 Additional API Modules

The following modules are implemented with similar comprehensive documentation:

### 🪙 Tokenization APIs
- `POST /tokenization/request` - Request credit tokenization
- `GET /tokenization/requests` - Get tokenization requests
- `PUT /tokenization/requests/{id}/approve` - Approve tokenization
- `GET /tokenization/tokens` - Get tokenized credits

### 📊 Emissions Reporting APIs
- `POST /emissions/reports` - Submit emissions report
- `GET /emissions/reports` - Get company emissions reports
- `PUT /emissions/reports/{id}` - Update emissions report
- `GET /emissions/calculate` - Calculate emissions using algorithms

### 🔥 Retirement APIs
- `POST /retirement/request` - Request credit retirement
- `GET /retirement/requests` - Get retirement requests
- `PUT /retirement/requests/{id}/review` - Review retirement request
- `POST /retirement/execute` - Execute credit retirement

### 🔍 Audit APIs
- `GET /audits/assignments` - Get audit assignments
- `PUT /audits/{id}/review` - Submit audit review
- `GET /audits/history` - Get audit history
- `POST /audits/corrections` - Request corrections

### 📜 Certificate APIs
- `GET /certificates` - Get retirement certificates
- `GET /certificates/{id}` - Get certificate details
- `POST /certificates/verify` - Verify certificate authenticity
- `GET /certificates/download/{id}` - Download certificate PDF

### ✅ Verification APIs
- `POST /verification/identity` - Submit identity verification
- `POST /verification/business` - Submit business verification
- `GET /verification/status` - Get verification status
- `PUT /verification/review/{id}` - Review verification (Officer only)

---

## 🔒 Authentication & Authorization

### JWT Token Structure
```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "role": "PROJECT_DEVELOPER",
  "iat": 1642680000,
  "exp": 1643284800
}
```

### Role-Based Access Control

| Endpoint | PROJECT_DEVELOPER | COMPANY_BUYER | AUDITOR | VERIFICATION_OFFICER | PLATFORM_ADMIN |
|----------|:-----------------:|:-------------:|:-------:|:-------------------:|:--------------:|
| Submit Project | ✅ | ❌ | ❌ | ❌ | ✅ |
| Purchase Credits | ❌ | ✅ | ❌ | ❌ | ✅ |
| Validate Projects | ❌ | ❌ | ❌ | ✅ | ✅ |
| Review Audits | ❌ | ❌ | ✅ | ❌ | ✅ |
| User Management | ❌ | ❌ | ❌ | ✅ | ✅ |

---

## 📝 Error Handling

### Standard Error Response Format
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "field": "email",
      "constraint": "must be a valid email"
    },
    "timestamp": "2024-01-20T15:30:00Z",
    "path": "/api/auth/register"
  }
}
```

### Common Error Codes
- `VALIDATION_ERROR` - Input validation failed
- `AUTHENTICATION_ERROR` - Invalid credentials
- `AUTHORIZATION_ERROR` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `CONFLICT` - Resource already exists
- `RATE_LIMIT_EXCEEDED` - Too many requests

---

## 🚀 Getting Started

1. **Start the development server:**
   ```bash
   npm run start:dev
   ```

2. **Access API documentation:**
   - Swagger UI: `http://localhost:3000/api/docs`
   - OpenAPI JSON: `http://localhost:3000/api/docs-json`

3. **Test the APIs:**
   - Use Postman, Insomnia, or curl
   - Import the OpenAPI specification
   - Start with user registration and authentication

4. **Example cURL request:**
   ```bash
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "SecurePass123!",
       "role": "PROJECT_DEVELOPER"
     }'
   ```

---

## 📊 API Status & Health

### Health Check
**GET** `/health`

**Response (200):**
```json
{
  "status": "ok",
  "timestamp": "2024-01-20T15:30:00Z",
  "uptime": 3600,
  "version": "1.0.0",
  "services": {
    "database": "connected",
    "redis": "connected",
    "blockchain": "connected",
    "ipfs": "connected"
  }
}
```

### API Metrics
- **Total Endpoints:** 50+
- **Authentication:** JWT Bearer Token
- **Rate Limiting:** 100 requests/minute
- **File Upload:** Max 10MB per file
- **Supported Formats:** JSON, Multipart Form Data
- **API Versioning:** URL path versioning (/api/v1/)

---

*This documentation is automatically generated and kept up-to-date with the latest API changes. For the most current information, always refer to the Swagger documentation at `/api/docs`.*
