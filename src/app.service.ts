import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'ai-dash API — Personal Control Center';
  }

  getHealth() {
    return {
      status: 'ok',
      service: 'ai-dash-api',
      timestamp: new Date().toISOString(),
    };
  }
}
