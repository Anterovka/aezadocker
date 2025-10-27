import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { ProjectVersionsService } from './project-versions.service';
import { ProjectVersionsController } from './project-versions.controller';
import { Project } from './entities/project.entity';
import { ProjectVersion } from './entities/project-version.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Project, ProjectVersion])],
  controllers: [ProjectsController, ProjectVersionsController],
  providers: [ProjectsService, ProjectVersionsService],
  exports: [ProjectsService, ProjectVersionsService],
})
export class ProjectsModule {}

