import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-custom';
import { Request } from 'express';
import { AuthService } from './auth.service';

/**
 * Custom strategy for API key authentication.
 * Used by MCP endpoints — agents pass `x-api-key` header.
 */
@Injectable()
export class ApiKeyStrategy extends PassportStrategy(Strategy, 'api-key') {
  constructor(private authService: AuthService) {
    super();
  }

  async validate(req: Request): Promise<any> {
    const apiKey = req.headers['x-api-key'] as string;
    if (!apiKey) throw new UnauthorizedException('API key required');

    const user = await this.authService.validateApiKey(apiKey);
    if (!user) throw new UnauthorizedException('Invalid API key');

    return { id: user.id, email: user.email, name: user.name, role: user.role };
  }
}
