declare const _default: () => {
    port: number;
    nodeEnv: string;
    apiPrefix: string;
    apiVersion: string;
    database: {
        url: string;
        poolMin: number;
        poolMax: number;
        poolIdleTimeout: number;
    };
    redis: {
        host: string;
        port: number;
        password: string;
        db: number;
    };
    jwt: {
        secret: string;
        expiresIn: string;
        refreshSecret: string;
        refreshExpiresIn: string;
    };
    security: {
        bcryptSaltRounds: number;
        sessionSecret: string;
    };
    cors: {
        origins: string[];
    };
    fileUpload: {
        maxFileSize: number;
        uploadDir: string;
        allowedFileTypes: string[];
    };
    throttle: {
        ttl: number;
        limit: number;
    };
    email: {
        smtp: {
            host: string;
            port: number;
            secure: boolean;
            auth: {
                user: string;
                pass: string;
            };
        };
        from: string;
    };
    blockchain: {
        rpcUrl: string;
        privateKey: string;
        carbonCreditContractAddress: string;
        marketplaceContractAddress: string;
        network: string;
        chainId: number;
        gas: {
            limit: number;
            price: number;
            maxFeePerGas: number;
            maxPriorityFeePerGas: number;
        };
    };
    ipfs: {
        pinata: {
            apiKey: string;
            secretKey: string;
        };
        gatewayUrl: string;
    };
    externalApis: {
        verra: {
            url: string;
            apiKey: string;
        };
        goldStandard: {
            url: string;
            apiKey: string;
        };
    };
    kyc: {
        jumio: {
            apiToken: string;
            apiSecret: string;
            baseUrl: string;
        };
        onfido: {
            apiToken: string;
            baseUrl: string;
        };
    };
    frontend: {
        url: string;
    };
    logging: {
        level: string;
        file: string;
    };
    monitoring: {
        sentryDsn: string;
        analyticsApiKey: string;
    };
    cache: {
        ttl: number;
        maxItems: number;
    };
    features: {
        enableEmailVerification: boolean;
        enableTwoFactorAuth: boolean;
        enableAuditLogs: boolean;
        enableFraudDetection: boolean;
        enableApiDocs: boolean;
        enablePlayground: boolean;
        mockExternalApis: boolean;
    };
    performance: {
        requestTimeout: number;
        keepAliveTimeout: number;
    };
    webhooks: {
        secret: string;
    };
    integrations: {
        slack: {
            webhookUrl: string;
        };
        discord: {
            webhookUrl: string;
        };
    };
    compliance: {
        auditLogRetentionDays: number;
        mode: string;
    };
    backup: {
        enabled: boolean;
        schedule: string;
        retentionDays: number;
    };
};
export default _default;
