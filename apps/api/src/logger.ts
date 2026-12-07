import type { LoggerService } from '@nestjs/common';
import { pino, type Logger } from 'pino';

export class ApplicationLogger implements LoggerService {
  constructor(readonly instance: Logger) {}

  log(message: unknown): void {
    this.write('info', message);
  }
  error(message: unknown): void {
    this.write('error', message);
  }
  warn(message: unknown): void {
    this.write('warn', message);
  }
  debug(message: unknown): void {
    this.write('debug', message);
  }
  verbose(message: unknown): void {
    this.write('trace', message);
  }
  fatal(message: unknown): void {
    this.write('fatal', message);
  }

  private write(
    level: 'info' | 'error' | 'warn' | 'debug' | 'trace' | 'fatal',
    message: unknown,
  ): void {
    this.instance[level](typeof message === 'string' ? message : 'Evento da aplicação');
  }
}

export function createLogger(level: string): Logger {
  return pino({
    level,
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'res.headers.set-cookie',
        'password',
        'token',
        'DATABASE_URL',
      ],
      remove: true,
    },
  });
}
