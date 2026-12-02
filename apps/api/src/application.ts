import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { StandardSchemaValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { AppModule } from './app.module.js';
import type { Environment } from './config.js';
import { ApiExceptionFilter } from './error.filter.js';
import { ApplicationLogger, createLogger } from './logger.js';

export function configureApplication(app: INestApplication, environment: Environment): void {
  const logger = createLogger(environment.LOG_LEVEL);
  app.useLogger(new ApplicationLogger(logger));
  app.use(helmet());
  app.use(
    pinoHttp({
      logger,
      genReqId: (_request, response) => {
        const id = randomUUID();
        response.setHeader('x-request-id', id);
        return id;
      },
      // Headers, bodies and query strings are deliberately absent from request logs.
      serializers: {
        req: (request: IncomingMessage & { id?: string }) => ({
          id: request.id,
          method: request.method,
          path: request.url?.split('?')[0],
        }),
        res: (response: ServerResponse) => ({ statusCode: response.statusCode }),
      },
    }),
  );
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.useGlobalFilters(new ApiExceptionFilter(logger));
  app.enableShutdownHooks();
  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('Bíblia de Bolso')
      .setDescription('Contrato público da API')
      .setVersion('0.1.0')
      .build(),
  );
  SwaggerModule.setup('docs', app, document);
}

export async function createApplication(): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get<ConfigService<Environment, true>>(ConfigService);
  configureApplication(app, {
    DATABASE_URL: config.get('DATABASE_URL', { infer: true }),
    PORT: config.get('PORT', { infer: true }),
    HOST: config.get('HOST', { infer: true }),
    NODE_ENV: config.get('NODE_ENV', { infer: true }),
    LOG_LEVEL: config.get('LOG_LEVEL', { infer: true }),
  });
  return app;
}
