export default () => ({
  // Application
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  apiPrefix: process.env.API_PREFIX || 'api',
  apiVersion: process.env.API_VERSION || 'v1',

  // Database
  database: {
    url: process.env.DATABASE_URL,
    poolMin: parseInt(process.env.DB_POOL_MIN, 10) || 2,
    poolMax: parseInt(process.env.DB_POOL_MAX, 10) || 10,
    poolIdleTimeout: parseInt(process.env.DB_POOL_IDLE_TIMEOUT, 10) || 30000,
  },

  // Redis
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD,
    db: parseInt(process.env.REDIS_DB, 10) || 0,
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },

  // Security
  security: {
    bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 12,
    sessionSecret: process.env.SESSION_SECRET,
  },

  // CORS
  cors: {
    origins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3001'],
  },

  // File Upload
  fileUpload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 10485760, // 10MB
    uploadDir: process.env.UPLOAD_DIR || './uploads',
    allowedFileTypes: process.env.ALLOWED_FILE_TYPES?.split(',') || [
      'pdf',
      'jpg',
      'jpeg',
      'png',
      'doc',
      'docx',
    ],
  },

  // Rate Limiting
  throttle: {
    ttl: parseInt(process.env.THROTTLE_TTL, 10) || 60,
    limit: parseInt(process.env.THROTTLE_LIMIT, 10) || 100,
  },

  // Email
  email: {
    smtp: {
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT, 10) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    },
    from: process.env.SMTP_FROM,
  },

  // Blockchain
  blockchain: {
    rpcUrl: process.env.ETHEREUM_RPC_URL,
    privateKey: process.env.PRIVATE_KEY,
    carbonCreditContractAddress: process.env.CARBON_CREDIT_CONTRACT_ADDRESS,
    marketplaceContractAddress: process.env.CARBON_CREDIT_MARKETPLACE_ADDRESS,
    network: process.env.NETWORK || 'sepolia',
    chainId: parseInt(process.env.CHAIN_ID, 10) || 11155111,
    gas: {
      limit: parseInt(process.env.GAS_LIMIT, 10) || 500000,
      price: parseInt(process.env.GAS_PRICE, 10) || 20000000000,
      maxFeePerGas: parseInt(process.env.MAX_FEE_PER_GAS, 10) || 30000000000,
      maxPriorityFeePerGas: parseInt(process.env.MAX_PRIORITY_FEE_PER_GAS, 10) || 2000000000,
    },
  },

  // IPFS
  ipfs: {
    pinata: {
      apiKey: process.env.PINATA_API_KEY,
      secretKey: process.env.PINATA_SECRET_KEY,
    },
    gatewayUrl: process.env.IPFS_GATEWAY_URL || 'https://gateway.pinata.cloud/ipfs/',
  },

  // External APIs
  externalApis: {
    verra: {
      url: process.env.VERRA_API_URL,
      apiKey: process.env.VERRA_API_KEY,
    },
    goldStandard: {
      url: process.env.GOLD_STANDARD_API_URL,
      apiKey: process.env.GOLD_STANDARD_API_KEY,
    },
  },

  // KYC/AML Providers
  kyc: {
    jumio: {
      apiToken: process.env.JUMIO_API_TOKEN,
      apiSecret: process.env.JUMIO_API_SECRET,
      baseUrl: process.env.JUMIO_BASE_URL || 'https://netverify.com/api/netverify/v2',
    },
    onfido: {
      apiToken: process.env.ONFIDO_API_TOKEN,
      baseUrl: process.env.ONFIDO_BASE_URL || 'https://api.onfido.com/v3',
    },
  },

  // Frontend
  frontend: {
    url: process.env.FRONTEND_URL || 'http://localhost:3001',
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'debug',
    file: process.env.LOG_FILE || 'logs/application.log',
  },

  // Monitoring
  monitoring: {
    sentryDsn: process.env.SENTRY_DSN,
    analyticsApiKey: process.env.ANALYTICS_API_KEY,
  },

  // Cache
  cache: {
    ttl: parseInt(process.env.CACHE_TTL, 10) || 3600,
    maxItems: parseInt(process.env.CACHE_MAX_ITEMS, 10) || 1000,
  },

  // Feature Flags
  features: {
    enableEmailVerification: process.env.ENABLE_EMAIL_VERIFICATION === 'true',
    enableTwoFactorAuth: process.env.ENABLE_TWO_FACTOR_AUTH === 'true',
    enableAuditLogs: process.env.ENABLE_AUDIT_LOGS === 'true',
    enableFraudDetection: process.env.ENABLE_FRAUD_DETECTION === 'true',
    enableApiDocs: process.env.ENABLE_API_DOCS === 'true',
    enablePlayground: process.env.ENABLE_PLAYGROUND === 'true',
    mockExternalApis: process.env.MOCK_EXTERNAL_APIS === 'true',
  },

  // Performance
  performance: {
    requestTimeout: parseInt(process.env.REQUEST_TIMEOUT, 10) || 30000,
    keepAliveTimeout: parseInt(process.env.KEEP_ALIVE_TIMEOUT, 10) || 5000,
  },

  // Webhooks
  webhooks: {
    secret: process.env.WEBHOOK_SECRET,
  },

  // Third-party Integrations
  integrations: {
    slack: {
      webhookUrl: process.env.SLACK_WEBHOOK_URL,
    },
    discord: {
      webhookUrl: process.env.DISCORD_WEBHOOK_URL,
    },
  },

  // Audit and Compliance
  compliance: {
    auditLogRetentionDays: parseInt(process.env.AUDIT_LOG_RETENTION_DAYS, 10) || 2555,
    mode: process.env.COMPLIANCE_MODE || 'strict',
  },

  // Backup
  backup: {
    enabled: process.env.BACKUP_ENABLED === 'true',
    schedule: process.env.BACKUP_SCHEDULE || '0 2 * * *',
    retentionDays: parseInt(process.env.BACKUP_RETENTION_DAYS, 10) || 30,
  },
});