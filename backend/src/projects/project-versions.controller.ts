import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  UseGuards, 
  Request,
  Query 
} from '@nestjs/common';
import { ProjectVersionsService } from './project-versions.service';
import { CreateProjectVersionDto, CompareVersionsDto, RestoreVersionDto } from './dto/project-version.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('projects/:projectId/versions')
@UseGuards(JwtAuthGuard)
export class ProjectVersionsController {
  constructor(private readonly versionsService: ProjectVersionsService) {}

  @Post()
  createVersion(
    @Request() req: any,
    @Param('projectId') projectId: string,
    @Body() createVersionDto: CreateProjectVersionDto,
  ) {
    return this.versionsService.createVersion(req.user.sub, {
      ...createVersionDto,
      projectId: +projectId,
    });
  }

  @Get()
  getProjectVersions(@Request() req: any, @Param('projectId') projectId: string) {
    return this.versionsService.getProjectVersions(req.user.sub, +projectId);
  }

  @Get(':version')
  getVersion(
    @Request() req: any,
    @Param('projectId') projectId: string,
    @Param('version') version: string,
  ) {
    return this.versionsService.getVersion(req.user.sub, +projectId, +version);
  }

  @Post('compare')
  compareVersions(
    @Request() req: any,
    @Param('projectId') projectId: string,
    @Body() compareDto: Omit<CompareVersionsDto, 'projectId'>,
  ) {
    return this.versionsService.compareVersions(req.user.sub, {
      ...compareDto,
      projectId: +projectId,
    });
  }

  @Post('restore')
  restoreVersion(
    @Request() req: any,
    @Param('projectId') projectId: string,
    @Body() restoreDto: Omit<RestoreVersionDto, 'projectId'>,
  ) {
    return this.versionsService.restoreVersion(req.user.sub, {
      ...restoreDto,
      projectId: +projectId,
    });
  }
}
