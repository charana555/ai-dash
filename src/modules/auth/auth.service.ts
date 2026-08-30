import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { SignupDto, LoginDto, CreateApiKeyDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async signup(dto: SignupDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already registered');

    const password = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { email: dto.email, name: dto.name, password },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });

    return this.generateTokens(user.id, user.email);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    return this.generateTokens(user.id, user.email);
  }

  async refresh(userId: string, email: string) {
    return this.generateTokens(userId, email);
  }

  private generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };
    return {
      accessToken: this.jwtService.sign(payload),
      refreshToken: this.jwtService.sign(payload, { expiresIn: '7d' }),
      user: { id: userId, email },
    };
  }

  // --- API Key management for MCP access ---

  async createApiKey(userId: string, dto: CreateApiKeyDto) {
    const rawKey = `aid_${crypto.randomUUID()}`;
    const keyHash = await bcrypt.hash(rawKey, 10);

    const apiKey = await this.prisma.apiKey.create({
      data: { name: dto.name, keyHash, userId },
      select: { id: true, name: true, createdAt: true },
    });

    return { ...apiKey, key: rawKey }; // Only shown once
  }

  async listApiKeys(userId: string) {
    return this.prisma.apiKey.findMany({
      where: { userId },
      select: { id: true, name: true, createdAt: true, lastUsed: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async revokeApiKey(userId: string, keyId: string) {
    const key = await this.prisma.apiKey.findFirst({ where: { id: keyId, userId } });
    if (!key) throw new UnauthorizedException('API key not found');
    await this.prisma.apiKey.delete({ where: { id: keyId } });
    return { revoked: true };
  }

  async validateApiKey(rawKey: string) {
    if (!rawKey?.startsWith('aid_')) return null;

    const keys = await this.prisma.apiKey.findMany();
    for (const key of keys) {
      if (await bcrypt.compare(rawKey, key.keyHash)) {
        await this.prisma.apiKey.update({
          where: { id: key.id },
          data: { lastUsed: new Date() },
        });
        const user = await this.prisma.user.findUnique({ where: { id: key.userId } });
        return user;
      }
    }
    return null;
  }
}
