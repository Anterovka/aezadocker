import { IsBoolean, IsString, IsOptional } from 'class-validator';

export class UpdateSystemSettingsDto {
  @IsOptional()
  @IsBoolean()
  userRegistration?: boolean;

  @IsOptional()
  @IsString()
  componentModeration?: 'automatic' | 'manual';

  @IsOptional()
  @IsBoolean()
  systemNotifications?: boolean;

  @IsOptional()
  @IsBoolean()
  maintenanceMode?: boolean;
}