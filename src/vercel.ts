import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { Request, Response } from 'express';
import { AppModule } from './app.module.js';
import { setupSwagger } from './swagger.js';

type ExpressHandler = (req: Request, res: Response) => unknown;

let cachedServer: ExpressHandler | null = null;
let initPromise: Promise<ExpressHandler> | null = null;

async function getServer(): Promise<ExpressHandler> {
  if (cachedServer) {
    return cachedServer;
  }

  if (!initPromise) {
    initPromise = (async () => {
      const app = await NestFactory.create(AppModule);

      app.enableCors();
      app.useGlobalPipes(
        new ValidationPipe({
          whitelist: true,
          forbidNonWhitelisted: true,
          transform: true,
        }),
      );

      setupSwagger(app);

      await app.init();
      cachedServer = app.getHttpAdapter().getInstance() as ExpressHandler;
      return cachedServer;
    })().catch((err) => {
      initPromise = null;
      console.error('Failed to initialize NestJS app on Vercel:', err);
      throw err;
    });
  }

  return initPromise;
}

export default async function handler(req: Request, res: Response) {
  const server = await getServer();
  return server(req, res);
}
