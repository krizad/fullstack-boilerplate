import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { HealthStatus } from '@repo/types';
import { Public } from './auth/public.decorator';

@ApiTags('health')
@Controller('health')
export class AppController {
  @Get()
  @Public()
  @ApiOkResponse({ description: 'Service is up' })
  getHealth(): HealthStatus {
    return {
      status: 'ok',
      service: 'api',
      timestamp: new Date().toISOString(),
    };
  }
}
