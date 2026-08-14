import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { jwtVerify } from 'jose';
import { Request } from 'express';
import type { AuthUser } from '@repo/types';
import { IS_PUBLIC_KEY } from './public.decorator';

type SupabaseJwtPayload = {
  sub: string;
  email?: string;
  role?: string;
};

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly enabled: boolean;

  constructor(
    private readonly reflector: Reflector,
    private readonly configService: ConfigService,
  ) {
    this.enabled = this.configService.get<string>('AUTH_ENABLED') === 'true';
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic || !this.enabled) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthUser }>();
    const user = await this.verifyRequest(request);
    request.user = user;
    return true;
  }

  private async verifyRequest(request: Request): Promise<AuthUser> {
    const secret = this.configService.get<string>('SUPABASE_JWT_SECRET');
    if (!secret) {
      throw new UnauthorizedException('SUPABASE_JWT_SECRET is not configured');
    }

    const header = request.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
    if (!token) {
      throw new UnauthorizedException('Missing bearer token');
    }

    try {
      const { payload } = await jwtVerify(
        token,
        new TextEncoder().encode(secret),
        {
          algorithms: ['HS256'],
        },
      );
      const jwt = payload as SupabaseJwtPayload;

      if (!jwt.sub || !jwt.email) {
        throw new UnauthorizedException('Invalid token payload');
      }

      return {
        id: jwt.sub,
        email: jwt.email,
        role: jwt.role ?? 'authenticated',
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid token';
      throw new UnauthorizedException(message);
    }
  }
}
