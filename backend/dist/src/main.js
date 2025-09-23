"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const config_1 = require("@nestjs/config");
const helmet_1 = require("helmet");
const compression = require("compression");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const configService = app.get(config_1.ConfigService);
    app.use((0, helmet_1.default)());
    app.use(compression());
    app.useGlobalPipes(new common_1.ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    app.enableCors({
        origin: configService.get('CORS_ORIGINS')?.split(',') || ['http://localhost:3001'],
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'Accept'],
        preflightContinue: false,
        optionsSuccessStatus: 204,
    });
    app.setGlobalPrefix(configService.get('API_PREFIX', 'api'));
    if (configService.get('ENABLE_API_DOCS', 'true') === 'true') {
        const config = new swagger_1.DocumentBuilder()
            .setTitle('Carbon Credit Marketplace API')
            .setDescription('Registry-based blockchain carbon credit marketplace API')
            .setVersion('1.0.0')
            .addBearerAuth()
            .addTag('Authentication', 'User authentication and authorization')
            .addTag('Users', 'User management and profiles')
            .addTag('Verification', 'KYC/KYB verification processes')
            .addTag('Registry', 'Registry project management')
            .addTag('Tokenization', 'Blockchain tokenization services')
            .addTag('Marketplace', 'Carbon credit marketplace operations')
            .addTag('Emissions', 'Emissions reporting and validation')
            .addTag('Retirement', 'Credit retirement workflows')
            .addTag('Audits', 'Audit and verification processes')
            .addTag('Certificates', 'Certificate generation and management')
            .build();
        const document = swagger_1.SwaggerModule.createDocument(app, config);
        swagger_1.SwaggerModule.setup('api/docs', app, document, {
            swaggerOptions: {
                persistAuthorization: true,
            },
        });
    }
    const port = configService.get('PORT', 3000);
    await app.listen(port);
    console.log(`🚀 Carbon Credit Marketplace API is running on: http://localhost:${port}`);
    console.log(`📚 API Documentation available at: http://localhost:${port}/api/docs`);
}
bootstrap().catch((error) => {
    console.error('❌ Error starting the application:', error);
    process.exit(1);
});
//# sourceMappingURL=main.js.map