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

export interface DockerHubTagResult {
  count: number;
  next?: string;
  previous?: string;
  results: DockerHubTag[];
}

export async function searchDockerHubImages(query: string, page: number = 1, pageSize: number = 25): Promise<DockerHubSearchResult> {
  try {
    const token = localStorage.getItem('auth_token');

    if (!token) {
      throw new Error('Требуется авторизация. Пожалуйста, войдите в систему.');
    }

    console.log('Запрос поиска образов:', { query, page, pageSize });

    const response = await fetch(
      `/api/docker-hub/search?q=${encodeURIComponent(query)}&page=${page}&pageSize=${pageSize}`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`HTTP error! status: ${response.status}, body: ${errorText}`);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('Поиск успешен. Найдено образов:', data.count);
    return data;
  } catch (error) {
    console.error('Ошибка при поиске образов в Docker Hub:', error);
    throw new Error('Не удалось выполнить поиск в Docker Hub');
  }
}

export async function getDockerHubTags(namespace: string, repository: string, page: number = 1, pageSize: number = 25): Promise<DockerHubTagResult> {
  try {
    const token = localStorage.getItem('auth_token');

    if (!token) {
      throw new Error('Требуется авторизация. Пожалуйста, войдите в систему.');
    }

    const response = await fetch(
      `/api/docker-hub/image/${namespace}/${repository}/tags?page=${page}&pageSize=${pageSize}`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`HTTP error! status: ${response.status}, body: ${errorText}`);

console.log('Возвращаем предопределенные теги для образа:', `${namespace}/${repository}`);
      return getDefaultTags(namespace, repository);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Ошибка при получении тегов образа:', error);

console.log('Возвращаем предопределенные теги из-за ошибки для образа:', `${namespace}/${repository}`);
    return getDefaultTags(namespace, repository);
  }
}

function getDefaultTags(namespace: string, repository: string): DockerHubTagResult {
  const imageName = `${namespace}/${repository}`;

const defaultTags: Record<string, DockerHubTag[]> = {
    'library/nginx': [
      { name: 'latest', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: 'alpine', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: '1.29', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: 'stable', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: 'mainline', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' }
    ],
    'library/postgres': [
      { name: 'latest', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: '16', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: '15', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: '14', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: 'alpine', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' }
    ],
    'library/mysql': [
      { name: 'latest', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: '8.0', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: '5.7', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: '8.0-oracle', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' }
    ],
    'library/redis': [
      { name: 'latest', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: '7', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: '6', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: 'alpine', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' }
    ],
    'library/node': [
      { name: 'latest', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: '20', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: '18', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: '16', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' },
      { name: 'alpine', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' }
    ]
  };

  const tags = defaultTags[imageName] || [
    { name: 'latest', size: 0, architecture: 'amd64', os: 'linux', tag_last_pushed: new Date().toISOString(), tag_last_pulled: new Date().toISOString(), layer: '', image_id: '' }
  ];

  return {
    results: tags,
    count: tags.length,
    next: undefined,
    previous: undefined
  };
}

export async function getDockerHubImage(namespace: string, repository: string): Promise<DockerHubImage> {
  try {
    const token = localStorage.getItem('auth_token');

    if (!token) {
      throw new Error('Требуется авторизация. Пожалуйста, войдите в систему.');
    }

    const response = await fetch(
      `/api/docker-hub/image/${namespace}/${repository}`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`HTTP error! status: ${response.status}, body: ${errorText}`);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Ошибка при получении информации об образе:', error);
    throw new Error('Не удалось получить информацию об образе');
  }
}

export function formatImageSize(bytes: number): string {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function formatPullCount(count: number): string {
  if (count >= 1000000) {
    return (count / 1000000).toFixed(1) + 'M';
  } else if (count >= 1000) {
    return (count / 1000).toFixed(1) + 'K';
  }
  return count.toString();
}

export async function getPopularImages(): Promise<DockerHubImage[]> {
  try {
    const token = localStorage.getItem('auth_token');

    if (!token) {
      throw new Error('Требуется авторизация. Пожалуйста, войдите в систему.');
    }

    const response = await fetch(
      '/api/docker-hub/popular?pageSize=20',
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`HTTP error! status: ${response.status}, body: ${errorText}`);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('Ошибка при получении популярных образов:', error);
    return [];
  }
}

export async function getOfficialImages(): Promise<DockerHubImage[]> {
  try {
    const token = localStorage.getItem('auth_token');

    if (!token) {
      throw new Error('Требуется авторизация. Пожалуйста, войдите в систему.');
    }

    const response = await fetch(
      '/api/docker-hub/category/official?pageSize=20',
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`HTTP error! status: ${response.status}, body: ${errorText}`);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('Ошибка при получении официальных образов:', error);
    return [];
  }
}

export async function checkImageAvailability(imageName: string): Promise<boolean> {
  try {
    const token = localStorage.getItem('auth_token');

    if (!token) {
      throw new Error('Требуется авторизация. Пожалуйста, войдите в систему.');
    }

if (!imageName.includes('/')) {
      const response = await fetch(
        `/api/docker-hub/image/library/${imageName}`,
        {
          method: 'HEAD',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      return response.ok;
    }

const [namespace, repository] = imageName.split('/');
    const response = await fetch(
      `/api/docker-hub/image/${namespace}/${repository}`,
      {
        method: 'HEAD',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }
    );
    return response.ok;
  } catch (error) {
    console.error('Ошибка при проверке доступности образа:', error);
    return false;
  }
}

export const RECOMMENDED_IMAGES = {
  web: [
    { name: 'nginx', description: 'Веб-сервер Nginx' },
    { name: 'apache/httpd', description: 'Веб-сервер Apache' },
    { name: 'node', description: 'Node.js runtime' },
    { name: 'python', description: 'Python runtime' },
    { name: 'php', description: 'PHP runtime' },
  ],
  database: [
    { name: 'postgres', description: 'PostgreSQL база данных' },
    { name: 'mysql', description: 'MySQL база данных' },
    { name: 'mongo', description: 'MongoDB база данных' },
    { name: 'redis', description: 'Redis кэш' },
    { name: 'elasticsearch', description: 'Elasticsearch поиск' },
  ],
  monitoring: [
    { name: 'prom/prometheus', description: 'Prometheus мониторинг' },
    { name: 'grafana/grafana', description: 'Grafana дашборды' },
    { name: 'jaegertracing/all-in-one', description: 'Jaeger трейсинг' },
    { name: 'fluent/fluentd', description: 'Fluentd логирование' },
  ],
  devops: [
    { name: 'jenkins/jenkins', description: 'Jenkins CI/CD' },
    { name: 'gitlab/gitlab-ce', description: 'GitLab CE' },
    { name: 'sonarqube', description: 'SonarQube анализ кода' },
    { name: 'portainer/portainer', description: 'Portainer управление' },
  ],
};
