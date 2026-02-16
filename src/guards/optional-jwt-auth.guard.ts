import {
    Injectable,
    CanActivate,
    ExecutionContext,
  } from '@nestjs/common';
  import { JwtService } from '@nestjs/jwt';
  import { ConfigService } from '@nestjs/config';
  import { Request } from 'express';
  import { AuthService } from '../auth/auth.service';
  
  @Injectable()
  export class OptionalJwtAuthGuard implements CanActivate {
    constructor(
      private jwtService: JwtService,
      private configService: ConfigService,
      private authService: AuthService,
    ) {}
  
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest<Request>();
      
      const token = this.extractTokenFromHeader(request);
      
      if (!token) {
        return true;  
      }
  
      try {
        const payload = await this.jwtService.verifyAsync(token, {
          secret: this.configService.getOrThrow('JWT_ACCESS_SECRET'),
        });
  
        const user = await this.authService.validateToken(payload.sub);
  
        request['user'] = user;
  
        return true; 
      } catch (error) {
        return true;  
      }
    }
  
    private extractTokenFromHeader(request: Request): string | undefined {
      const authHeader = request.headers.authorization;
      
      if (!authHeader) {
        return undefined;
      }
  
      const [type, token] = authHeader.split(' ');
  
      return type === 'Bearer' ? token : undefined;
    }
  }