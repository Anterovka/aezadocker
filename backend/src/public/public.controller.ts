import { Controller, Get } from '@nestjs/common';
import { SettingsService } from '../settings/settings.service';

@Controller('public')
export class PublicController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('maintenance-status')
  async getMaintenanceStatus() {
    try {
      const maintenanceMode = await this.settingsService.getSetting('maintenanceMode');
      return {
        maintenanceMode: maintenanceMode === true,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        maintenanceMode: false,
        error: 'Failed to check maintenance status',
        timestamp: new Date().toISOString()
      };
    }
  }
}
