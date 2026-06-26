import 'reflect-metadata';
import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('nest');
  app.use(cookieParser());
  const port = process.env.NEST_PORT || 3001;
  await app.listen(port);
  console.log('Nest companion running on http://localhost:' + port);
}

bootstrap();
