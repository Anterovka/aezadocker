import { Module } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../admin/admin.guard';
import { JwtStrategy } from '../auth/strategies/jwt.strategy';

@Module({
  providers: [JwtAuthGuard, AdminGuard, JwtStrategy],
  exports: [JwtAuthGuard, AdminGuard],
})
export class GuardsModule {}
