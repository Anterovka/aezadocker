import { Controller, Get, Query, Param, UseGuards, Request } from '@nestjs/common';
import { DockerHubService } from './docker-hub.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('docker-hub')
@UseGuards(JwtAuthGuard)
export class DockerHubController {
  constructor(private readonly dockerHubService: DockerHubService) {}

  @Get('search')
  async searchImages(
    @Query('q') query: string,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '25',
    @Request() req: any
  ) {
    if (!query || query.trim().length === 0) {
      return this.dockerHubService.getPopularImages(parseInt(page), parseInt(pageSize));
    }

    return this.dockerHubService.searchImages(
      query.trim(),
      parseInt(page),
      parseInt(pageSize)
    );
  }

  @Get('popular')
  async getPopularImages(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '25',
    @Request() req: any
  ) {
    return this.dockerHubService.getPopularImages(parseInt(page), parseInt(pageSize));
  }

  @Get('category/:category')
  async getImagesByCategory(
    @Param('category') category: string,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '25',
    @Request() req: any
  ) {
    return this.dockerHubService.getImagesByCategory(
      category,
      parseInt(page),
      parseInt(pageSize)
    );
  }

  @Get('image/:namespace/:name')
  async getImageDetails(
    @Param('namespace') namespace: string,
    @Param('name') name: string,
    @Request() req: any
  ) {
    return this.dockerHubService.getImageDetails(namespace, name);
  }

  @Get('image/:namespace/:name/tags')
  async getImageTags(
    @Param('namespace') namespace: string,
    @Param('name') name: string,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '100',
    @Request() req: any
  ) {
    return this.dockerHubService.getImageTags(
      namespace,
      name,
      parseInt(page),
      parseInt(pageSize)
    );
  }

  @Get('image/:namespace/:name/size')
  async getImageSize(
    @Param('namespace') namespace: string,
    @Param('name') name: string,
    @Query('tag') tag: string = 'latest',
    @Request() req: any
  ) {
    return this.dockerHubService.getImageSize(namespace, name, tag);
  }

  @Get('recommended')
  async getRecommendedImages(
    @Query('type') types: string | string[],
    @Request() req: any
  ) {
    const typeArray = Array.isArray(types) ? types : [types];
    const recommendations = [];

    for (const type of typeArray) {
      switch (type.toLowerCase()) {
        case 'web':
          recommendations.push(...await this.getWebServerImages());
          break;
        case 'database':
          recommendations.push(...await this.getDatabaseImages());
          break;
        case 'cache':
          recommendations.push(...await this.getCacheImages());
          break;
        case 'proxy':
          recommendations.push(...await this.getProxyImages());
          break;
        case 'monitoring':
          recommendations.push(...await this.getMonitoringImages());
          break;
      }
    }

    return {
      recommendations: recommendations.slice(0, 20),
      total: recommendations.length
    };
  }

  private async getWebServerImages() {
    const result = await this.dockerHubService.searchImages('nginx apache httpd', 1, 5);
    return result.results.map(img => ({ ...img, category: 'web' }));
  }

  private async getDatabaseImages() {
    const result = await this.dockerHubService.searchImages('postgres mysql mongodb redis', 1, 5);
    return result.results.map(img => ({ ...img, category: 'database' }));
  }

  private async getCacheImages() {
    const result = await this.dockerHubService.searchImages('redis memcached', 1, 3);
    return result.results.map(img => ({ ...img, category: 'cache' }));
  }

  private async getProxyImages() {
    const result = await this.dockerHubService.searchImages('traefik nginx-proxy', 1, 3);
    return result.results.map(img => ({ ...img, category: 'proxy' }));
  }

  private async getMonitoringImages() {
    const result = await this.dockerHubService.searchImages('prometheus grafana', 1, 3);
    return result.results.map(img => ({ ...img, category: 'monitoring' }));
  }
}
