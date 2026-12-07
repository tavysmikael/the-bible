import { Controller, Get, Query, ServiceUnavailableException } from '@nestjs/common';
import { z } from 'zod';
import { ApiOkResponse, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import {
  healthSchema,
  readySchema,
  type HealthResponse,
  type ReadyResponse,
} from '@biblia/contracts';
import { PrismaService } from './prisma.service.js';

@ApiTags('Saúde')
@Controller()
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  @ApiOkResponse({
    description: 'Processo ativo',
    schema: {
      type: 'object',
      required: ['status', 'service'],
      properties: {
        status: { type: 'string', enum: ['ok'] },
        service: { type: 'string', enum: ['biblia-api'] },
      },
    },
  })
  health(@Query({ schema: z.strictObject({}) }) _query: Record<string, never>): HealthResponse {
    return healthSchema.parse({ status: 'ok', service: 'biblia-api' });
  }

  @Get('ready')
  @ApiOkResponse({
    description: 'Banco disponível',
    schema: {
      type: 'object',
      required: ['status', 'database'],
      properties: {
        status: { type: 'string', enum: ['ready'] },
        database: { type: 'string', enum: ['up'] },
      },
    },
  })
  @ApiServiceUnavailableResponse({ description: 'Banco indisponível' })
  async ready(): Promise<ReadyResponse> {
    try {
      await this.prisma.ping();
      return readySchema.parse({ status: 'ready', database: 'up' });
    } catch {
      throw new ServiceUnavailableException();
    }
  }
}
