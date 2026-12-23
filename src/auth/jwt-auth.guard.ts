import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  // Menolak request jika token JWT tidak ada, tidak valid, atau kedaluwarsa.
  handleRequest<TUser>(error: Error | null, user: TUser | false): TUser {
    if (error) {
      throw error;
    }

    if (!user) {
      throw new UnauthorizedException('Token tidak ada atau tidak valid');
    }

    return user;
  }
}
