import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';

export interface DockerHubImage {
  name: string;
  namespace: string;
  repository_type: string;
  status: number;
  description: string;
  is_private: boolean;
  is_automated: boolean;
  can_edit: boolean;
  star_count: number;
  pull_count: number;
  last_updated: string;
  date_registered: string;
  collaborator_count: number;
  affiliation: string;
  hub_user: string;
  has_starred: boolean;
  full_description: string;
  permissions: {
    read: boolean;
    write: boolean;
    admin: boolean;
  };
  media_types: string[];
  content_types: string[];
  categories: string[];
}

export interface DockerHubSearchResult {
  count: number;
  next?: string;
  previous?: string;
  results: DockerHubImage[];
}

export interface DockerHubImageDetails {
  user: string;
  name: string;
  namespace: string;
  repository_type: string;
  status: number;
  description: string;
  is_private: boolean;
  is_automated: boolean;
  can_edit: boolean;
  star_count: number;
  pull_count: number;
  last_updated: string;
  date_registered: string;
  collaborator_count: number;
  affiliation: string;
  hub_user: string;
  has_starred: boolean;
  full_description: string;
  permissions: {
    read: boolean;
    write: boolean;
    admin: boolean;
  };
  media_types: string[];
  content_types: string[];
  categories: string[];
  tags: DockerHubTag[];
}

export interface DockerHubTag {
  layer: string;
  name: string;
  tag_last_pushed: string;
  tag_last_pulled: string;
  image_id: string;
  size: number;
  architecture: string;
  os: string;
  os_version?: string;
  os_features?: string[];
  variant?: string;
  features?: string[];
}

@Injectable()
export class DockerHubService {
  private readonly DOCKER_HUB_API_URL = 'https://hub.docker.com/v2';
  private readonly DOCKER_HUB_SEARCH_URL = 'https://hub.docker.com/v2/repositories/search';

  async searchImages(query: string, page: number = 1, pageSize: number = 25): Promise<DockerHubSearchResult> {
    try {
      const response = await axios.get(this.DOCKER_HUB_SEARCH_URL, {
        params: {
          q: query,
          page: page,
          page_size: pageSize,
          ordering: '-pull_count'
        }
      });

      return response.data;
    } catch (error) {
      console.error('Ошибка поиска образов в Docker Hub:', error);
      throw new HttpException(
        'Не удалось выполнить поиск образов в Docker Hub',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async getImageDetails(namespace: string, name: string): Promise<DockerHubImageDetails> {
    try {
      const url = `${this.DOCKER_HUB_API_URL}/repositories/${namespace}/${name}`;
      console.log('Запрос к Docker Hub:', url);
      const response = await axios.get(url);
      console.log('Успешный ответ от Docker Hub для образа:', `${namespace}/${name}`);
      return response.data;
    } catch (error) {
      console.error(`Ошибка получения деталей образа ${namespace}/${name}:`, {
        message: error instanceof Error ? error.message : 'Unknown error',
        response: axios.isAxiosError(error) ? error.response?.data : null,
        status: axios.isAxiosError(error) ? error.response?.status : null
      });
      throw new HttpException(
        `Не удалось получить информацию об образе ${namespace}/${name}`,
        HttpStatus.NOT_FOUND
      );
    }
  }

  async getImageTags(namespace: string, name: string, page: number = 1, pageSize: number = 100): Promise<{ results: DockerHubTag[]; count: number; next?: string; previous?: string }> {
    try {
      const response = await axios.get(`${this.DOCKER_HUB_API_URL}/repositories/${namespace}/${name}/tags`, {
        params: {
          page: page,
          page_size: pageSize,
          ordering: '-last_updated'
        }
      });

      return response.data;
    } catch (error) {
      console.error(`Ошибка получения тегов образа ${namespace}/${name}:`, error);
      throw new HttpException(
        `Не удалось получить теги образа ${namespace}/${name}`,
        HttpStatus.NOT_FOUND
      );
    }
  }

  async getPopularImages(page: number = 1, pageSize: number = 25): Promise<DockerHubSearchResult> {
    try {

      const response = await axios.get(`${this.DOCKER_HUB_API_URL}/repositories/library`, {
        params: {
          page: page,
          page_size: pageSize,
          ordering: '-pull_count'
        }
      });

      return response.data;
    } catch (error) {
      console.error('Ошибка получения популярных образов:', error);
      throw new HttpException(
        'Не удалось получить популярные образы',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async getImagesByCategory(category: string, page: number = 1, pageSize: number = 25): Promise<DockerHubSearchResult> {
    try {

      if (category === 'official') {
        console.log('Получение официальных образов из библиотеки library');
        const response = await axios.get(`${this.DOCKER_HUB_API_URL}/repositories/library`, {
          params: {
            page: page,
            page_size: pageSize,
            ordering: '-pull_count'
          }
        });
        console.log('Официальные образы получены:', response.data.count);
        return response.data;
      }

const categoryKeywords = {
        'web': 'nginx apache httpd',
        'database': 'postgres mysql mongodb redis',
        'cache': 'redis memcached',
        'monitoring': 'prometheus grafana',
        'proxy': 'nginx traefik'
      };

      const searchQuery = categoryKeywords[category as keyof typeof categoryKeywords] || category;
      console.log(`Поиск образов по категории ${category}:`, searchQuery);

      const response = await axios.get(this.DOCKER_HUB_SEARCH_URL, {
        params: {
          q: searchQuery,
          page: page,
          page_size: pageSize,
          ordering: '-pull_count'
        }
      });

      console.log(`Образы категории ${category} получены:`, response.data.count);
      return response.data;
    } catch (error) {
      console.error(`Ошибка получения образов категории ${category}:`, {
        message: error instanceof Error ? error.message : 'Unknown error',
        response: axios.isAxiosError(error) ? error.response?.data : null,
        status: axios.isAxiosError(error) ? error.response?.status : null
      });
      throw new HttpException(
        `Не удалось получить образы категории ${category}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  formatImageSize(bytes: number): string {
    if (bytes === 0) return '0 B';

    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  async getImageSize(namespace: string, name: string, tag: string = 'latest'): Promise<{ size: number; formattedSize: string }> {
    try {
      const tags = await this.getImageTags(namespace, name);
      const targetTag = tags.results.find(t => t.name === tag);

      if (!targetTag) {
        throw new HttpException(
          `Тег ${tag} не найден для образа ${namespace}/${name}`,
          HttpStatus.NOT_FOUND
        );
      }

      return {
        size: targetTag.size,
        formattedSize: this.formatImageSize(targetTag.size)
      };
    } catch (error) {
      console.error(`Ошибка получения размера образа ${namespace}/${name}:${tag}:`, error);
      throw new HttpException(
        `Не удалось получить размер образа ${namespace}/${name}:${tag}`,
        HttpStatus.NOT_FOUND
      );
    }
  }
}
