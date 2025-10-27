import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { ProjectsModule } from './projects/projects.module';
import { ComponentsModule } from './components/components.module';
import { AdminModule } from './admin/admin.module';
import { SetupModule } from './setup/setup.module';
import { DockerHubModule } from './docker-hub/docker-hub.module';
import { User } from './auth/entities/user.entity';
import { Project } from './projects/entities/project.entity';
import { ProjectVersion } from './projects/entities/project-version.entity';
import { Component } from './components/entities/component.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'database.db',
      entities: [User, Project, ProjectVersion, Component],
      synchronize: true, // Для разработки. В продакшене false
    }),
    AuthModule,
    ProjectsModule,
    ComponentsModule,
    AdminModule,
    SetupModule,
    DockerHubModule,
  ],
})
export class AppModule {}

