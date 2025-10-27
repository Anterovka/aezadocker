import { Module } from '@nestjs/common';
import { DockerHubController } from './docker-hub.controller';
import { DockerHubService } from './docker-hub.service';

@Module({
  controllers: [DockerHubController],
  providers: [DockerHubService],
  exports: [DockerHubService],
})
export class DockerHubModule {}
