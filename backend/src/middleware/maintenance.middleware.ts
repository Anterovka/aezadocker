import { Injectable, NestMiddleware, ForbiddenException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { SettingsService } from '../settings/settings.service';

@Injectable()
export class MaintenanceMiddleware implements NestMiddleware {
  constructor(private settingsService: SettingsService) {}

  async use(req: Request, res: Response, next: NextFunction) {

    const maintenanceMode = await this.settingsService.getSetting('maintenanceMode');

    if (maintenanceMode === true) {

      const isAdminRoute = req.path.startsWith('/admin');
      const isAuthRoute = req.path.startsWith('/auth');
      const isSetupRoute = req.path.startsWith('/setup');

      if (!isAdminRoute && !isAuthRoute && !isSetupRoute) {

        const token = req.headers.authorization?.replace('Bearer ', '');

        if (!token) {
          throw new ForbiddenException('Система находится в режиме обслуживания');
        }

throw new ForbiddenException('Система находится в режиме обслуживания');
      }
    }

    next();
  }
}
