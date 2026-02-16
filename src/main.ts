import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import {join} from "path";
import { existsSync, mkdirSync } from 'fs';


function ensureUploadsFolderExists() {
  const uploadDir = join(__dirname, '..', 'uploads');
  const vehiclesDir = join(__dirname, '..', 'uploads', 'vehicles');

  if (!existsSync(uploadDir)) {
    mkdirSync(uploadDir);
    console.log('[INFO] Created uploads directory');
  }

  if (!existsSync(vehiclesDir)) {
    mkdirSync(vehiclesDir, { recursive: true });
    console.log('[INFO] Created uploads/vehicles directory');
  }
}

async function bootstrap() {
  ensureUploadsFolderExists();

  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions:{
      enableImplicitConversion: true,
    },
  }));

  const config = new DocumentBuilder()
  .setTitle('Car Shop API')
  .setDescription('API for platform for selling cars')
  .setVersion('1.0')
  .addBearerAuth()
  .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  app.useGlobalFilters(new HttpExceptionFilter());


  app.useStaticAssets(join(__dirname, "..", "uploads"),{
    prefix: "/uploads",
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
