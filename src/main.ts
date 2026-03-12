import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';

dotenv.config();

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule);

  // Configuración global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // CORS
  app.enableCors({
    origin: (process.env.CORS_ORIGIN || 'http://localhost:3001').split(','),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  logger.log(`🚀 Fiscalistas.ai Backend iniciado en http://localhost:${port}`);
  logger.log(`📡 Ambiente: ${process.env.NODE_ENV || 'development'}`);
  logger.log(`🔐 Supabase: ${process.env.SUPABASE_URL?.split('/').pop() || 'Not configured'}`);
}

bootstrap().catch((err) => {
  console.error('❌ Error iniciando aplicación:', err);
  process.exit(1);
});
