const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { SwaggerModule, DocumentBuilder } = require('@nestjs/swagger');
const { ConfigService } = require('@nestjs/config');
const helmet = require('helmet');
const compression = require('compression');
const express = require('express');

// Try multiple paths for the compiled module
let AppModule;
try {
  AppModule = require('../dist/app.module').AppModule;
} catch (error) {
  try {
    AppModule = require('./dist/app.module').AppModule;
  } catch (error2) {
    try {
      AppModule = require('/var/task/dist/app.module').AppModule;
    } catch (error3) {
      console.error('Failed to load AppModule from any path:', {
        error1: error.message,
        error2: error2.message,
        error3: error3.message,
        __dirname,
        cwd: process.cwd()
      });
      throw new Error('Could not load AppModule');
    }
  }
}

let app;
let server;

async function createApp() {
  if (!app) {
    console.log('Creating new NestJS app instance...');
    console.log('Environment check:', {
      NODE_ENV: process.env.NODE_ENV,
      DATABASE_URL: process.env.DATABASE_URL ? 'Set' : 'Missing',
      JWT_SECRET: process.env.JWT_SECRET ? 'Set' : 'Missing',
      __dirname,
      cwd: process.cwd()
    });
    
    // Create Express app for serverless
    const expressApp = express();
    
    app = await NestFactory.create(AppModule, expressApp, {
      logger: ['error', 'warn', 'log'],
    });
    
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

    await app.init();
    server = app.getHttpAdapter().getInstance();
    console.log('NestJS app initialized successfully');
  }
  return { app, server };
}

module.exports = async (req, res) => {
  try {
    // Add timeout protection
    const timeoutId = setTimeout(() => {
      if (!res.headersSent) {
        console.error('Request timeout in serverless handler');
        res.status(504).json({ error: 'Request timeout' });
      }
    }, 25000); // 25 second timeout

    const { server } = await createApp();
    clearTimeout(timeoutId);
    
    if (!res.headersSent) {
      return server(req, res);
    }
  } catch (error) {
    console.error('Error in serverless handler:', error);
    console.error('Error stack:', error.stack);
    console.error('Environment check:', {
      NODE_ENV: process.env.NODE_ENV,
      DATABASE_URL: process.env.DATABASE_URL ? 'Set' : 'Missing',
      JWT_SECRET: process.env.JWT_SECRET ? 'Set' : 'Missing'
    });
    
    if (!res.headersSent) {
      res.status(500).json({ 
        error: 'Internal server error',
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }
};
