import { IsString, IsOptional, IsArray } from 'class-validator';

export class UpdateComponentDto {
  @IsOptional()
  @IsString()
  name?: string;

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

  @IsOptional()
  @IsArray()
  blocks?: any[];

  @IsOptional()
  @IsArray()
  connections?: any[];
}
