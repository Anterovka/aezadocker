import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemSettings } from './entities/settings.entity';
import { UpdateSystemSettingsDto } from './dto/settings.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(SystemSettings)
    private settingsRepository: Repository<SystemSettings>,
  ) {}

  async getSettings(): Promise<SystemSettings> {
    let settings = await this.settingsRepository.findOne({ where: {} });
    if (!settings) {
      settings = this.settingsRepository.create({});
      await this.settingsRepository.save(settings);
    }
    return settings;
  }

  async updateSettings(updateDto: UpdateSystemSettingsDto): Promise<SystemSettings> {
    console.log('Updating settings with:', updateDto);
    let settings = await this.getSettings();
    console.log('Current settings:', settings);
    this.settingsRepository.merge(settings, updateDto);
    console.log('Merged settings:', settings);
    const result = await this.settingsRepository.save(settings);
    console.log('Saved settings:', result);
    return result;
  }

  async getSetting(key: keyof SystemSettings): Promise<any> {
    const settings = await this.getSettings();
    console.log(`Getting setting ${key}:`, settings[key]);
    return settings[key];
  }
}