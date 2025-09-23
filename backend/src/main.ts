import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import * as compression from 'compression';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Security middleware
  app.use(helmet());
  app.use(compression());

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // CORS configuration
  app.enableCors({
    origin: configService.get('CORS_ORIGINS')?.split(',') || ['http://localhost:3001'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'Accept'],
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });

  // API prefix
  app.setGlobalPrefix(configService.get('API_PREFIX', 'api'));

  // Swagger API documentation
  if (configService.get('ENABLE_API_DOCS', 'true') === 'true') {
    const config = new DocumentBuilder()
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

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document, {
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
