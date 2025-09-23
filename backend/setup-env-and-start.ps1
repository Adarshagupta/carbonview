# Create .env file with blockchain configuration
Write-Host "🔧 Creating .env file with Infura blockchain configuration..." -ForegroundColor Green

$envContent = @"
# Database Configuration
DATABASE_URL="postgresql://neondb_owner:npg_nDHPdCB1e0FJ@ep-autumn-boat-a14vlu8c-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-refresh-token-secret-key
JWT_REFRESH_EXPIRES_IN=30d

# Blockchain Configuration - INFURA SETUP
ETHEREUM_RPC_URL=https://sepolia.infura.io/v3/fa33dde9e4f14d51b1e1ecf9006bcb89
PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234
CARBON_CREDIT_CONTRACT_ADDRESS=0x0000000000000000000000000000000000000000
CARBON_CREDIT_MARKETPLACE_ADDRESS=0x0000000000000000000000000000000000000000
NETWORK=sepolia
CHAIN_ID=11155111

# Gas Configuration
GAS_LIMIT=500000
GAS_PRICE=20000000000
MAX_FEE_PER_GAS=30000000000
MAX_PRIORITY_FEE_PER_GAS=2000000000

# SMTP Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=aryadivyansh01122006@gmail.com
SMTP_PASS=nzbk hjuf ytdl taxv
SMTP_FROM=aryadivyansh01122006@gmail.com

# IPFS Configuration
PINATA_API_KEY=your-pinata-api-key
PINATA_SECRET_KEY=your-pinata-secret-key
IPFS_GATEWAY_URL=https://gateway.pinata.cloud/ipfs/

# External Registry APIs
VERRA_API_URL= 
VERRA_API_KEY=your-verra-api-key
GOLD_STANDARD_API_URL=https://registry.goldstandard.org/api
GOLD_STANDARD_API_KEY=your-gold-standard-api-key

# KYC/AML Service Providers
JUMIO_API_TOKEN=your-jumio-api-token
JUMIO_API_SECRET=your-jumio-api-secret
JUMIO_BASE_URL=https://netverify.com/api/netverify/v2
ONFIDO_API_TOKEN=your-onfido-api-token
ONFIDO_BASE_URL=https://api.onfido.com/v3

# Application Configuration
PORT=3000
NODE_ENV=development
API_VERSION=v1
API_PREFIX=api

# Frontend Configuration
FRONTEND_URL=http://localhost:3001
CORS_ORIGINS=http://localhost:3001,http://localhost:3000

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads
ALLOWED_FILE_TYPES=pdf,jpg,jpeg,png,doc,docx

# Rate Limiting
THROTTLE_TTL=60
THROTTLE_LIMIT=100

# Security Configuration
BCRYPT_SALT_ROUNDS=12
SESSION_SECRET=your-session-secret-key

# Logging Configuration
LOG_LEVEL=debug
LOG_FILE=logs/application.log

# Monitoring and Analytics
SENTRY_DSN=your-sentry-dsn-for-error-tracking
ANALYTICS_API_KEY=your-analytics-api-key

# Webhook Configuration
WEBHOOK_SECRET=your-webhook-secret-for-external-services

# Database Pool Configuration
DB_POOL_MIN=2
DB_POOL_MAX=10
DB_POOL_IDLE_TIMEOUT=30000

# Cache Configuration
CACHE_TTL=3600
CACHE_MAX_ITEMS=1000

# Audit and Compliance
AUDIT_LOG_RETENTION_DAYS=2555
COMPLIANCE_MODE=strict

# Development/Testing Configuration
ENABLE_API_DOCS=true
ENABLE_PLAYGROUND=true
MOCK_EXTERNAL_APIS=false

# Backup Configuration
BACKUP_ENABLED=true
BACKUP_SCHEDULE=0 2 * * *
BACKUP_RETENTION_DAYS=30

# Performance Configuration
REQUEST_TIMEOUT=30000
KEEP_ALIVE_TIMEOUT=5000

# Feature Flags
ENABLE_EMAIL_VERIFICATION=true
ENABLE_TWO_FACTOR_AUTH=false
ENABLE_AUDIT_LOGS=true
ENABLE_FRAUD_DETECTION=true

# Third-party Integrations
SLACK_WEBHOOK_URL=your-slack-webhook-for-notifications
DISCORD_WEBHOOK_URL=your-discord-webhook-for-notifications
"@

Set-Content -Path ".env" -Value $envContent -Encoding UTF8
Write-Host "✅ .env file created successfully!" -ForegroundColor Green

Write-Host "`n🚀 Starting server with blockchain configuration..." -ForegroundColor Yellow
npm run start:dev
