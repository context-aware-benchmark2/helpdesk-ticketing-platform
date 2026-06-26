import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'helpdesk-shared-signing-secret';
const ISSUER = process.env.JWT_ISSUER || 'helpdesk-ticketing-platform';
const AUDIENCE = process.env.JWT_AUDIENCE || 'helpdesk-clients';

function extractToken(req: any): string | null {
  if (req.cookies && req.cookies.token) return req.cookies.token;
  const header = req.headers && req.headers.authorization;
  if (header && header.startsWith('Bearer ')) return header.slice(7);
  return null;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const token = extractToken(req);
    if (!token) throw new UnauthorizedException();
    try {
      const payload: any = jwt.verify(token, SECRET, { issuer: ISSUER, audience: AUDIENCE });
      req.user = {
        id: Number(payload.sub),
        email: payload.email,
        name: payload.name,
        role: payload.role,
        teamId: payload.teamId,
        permissions: payload.permissions || []
      };
      return true;
    } catch (err) {
      throw new UnauthorizedException();
    }
  }
}
