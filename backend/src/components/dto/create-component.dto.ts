import { IsString, IsOptional, IsArray } from 'class-validator';

export class CreateComponentDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsArray()
  tags?: string[];

  @IsArray()
  blocks!: any[];

  @IsArray()
  connections!: any[];
}
