import { IsString, IsOptional, IsNumber, IsNotEmpty } from 'class-validator';

export class CreateProjectVersionDto {
  @IsNumber()
  @IsNotEmpty()
  projectId!: number;

  @IsString()
  @IsNotEmpty()
  schema!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  changes?: string;

  @IsString()
  @IsOptional()
  createdBy?: string;
}

export class CompareVersionsDto {
  @IsNumber()
  @IsNotEmpty()
  projectId!: number;

  @IsNumber()
  @IsNotEmpty()
  version1!: number;

  @IsNumber()
  @IsNotEmpty()
  version2!: number;
}

export class RestoreVersionDto {
  @IsNumber()
  @IsNotEmpty()
  projectId!: number;

  @IsNumber()
  @IsNotEmpty()
  version!: number;
}
