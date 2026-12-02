import { Catch, HttpException, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import type { Request, Response } from 'express';
import type { Logger } from 'pino';
import { apiErrorSchema, type ApiError } from '@biblia/contracts';
import { randomUUID } from 'node:crypto';

function classify(status: number): Pick<ApiError, 'code' | 'message'> {
  switch (status) {
    case 400:
      return { code: 'BAD_REQUEST', message: 'Confira os dados enviados.' };
    case 404:
      return { code: 'NOT_FOUND', message: 'Recurso não encontrado.' };
    case 429:
      return {
        code: 'RATE_LIMITED',
        message: 'Muitas solicitações. Tente novamente em instantes.',
      };
    case 503:
      return { code: 'DATABASE_UNAVAILABLE', message: 'Serviço temporariamente indisponível.' };
    default:
      return { code: 'INTERNAL_ERROR', message: 'Não foi possível concluir a solicitação.' };
  }
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: Logger) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request & { id?: string }>();
    const response = http.getResponse<Response>();
    const statusCode = exception instanceof HttpException ? exception.getStatus() : 500;
    const error = apiErrorSchema.parse({
      statusCode,
      ...classify(statusCode),
      requestId: request.id ?? randomUUID(),
    });
    // Do not serialize the original exception: driver errors may contain credentials.
    this.logger[statusCode >= 500 ? 'error' : 'warn'](
      { code: error.code, statusCode, requestId: error.requestId },
      'Solicitação não concluída',
    );
    response.setHeader('x-request-id', error.requestId);
    response.status(statusCode).json(error);
  }
}
