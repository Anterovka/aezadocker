import * as yaml from 'js-yaml';

export interface DockerComposeService {
  image?: string;
  build?: string | { context: string; dockerfile?: string };
  ports?: string[];
  environment?: string[] | Record<string, string>;
  volumes?: string[];
  networks?: string[];
  depends_on?: string[];
  restart?: string;
  command?: string | string[];
  [key: string]: any;
}

export interface DockerComposeFile {
  version?: string;
  services: Record<string, DockerComposeService>;
  networks?: Record<string, any>;
  volumes?: Record<string, any>;
}

export interface BlockData {
  id: string;
  type: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  properties: {
    image?: string;
    ports?: string[];
    environment?: string[];
    volumes?: string[];
    networks?: string[];
    depends_on?: string[];
    restart?: string;
    command?: string;
    [key: string]: any;
  };
}

export interface ConnectionData {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

export interface SchemaData {
  blocks: BlockData[];
  connections: ConnectionData[];
}

export function parseDockerComposeToSchema(content: string): SchemaData {
  try {
    const dockerCompose = yaml.load(content) as any;

    if (!dockerCompose) {
      throw new Error('Файл пустой или не является валидным YAML');
    }

if (dockerCompose.x_aeza_metadata) {
      console.log('Найдены метаданные AEZA, восстанавливаем точную схему');
      return {
        blocks: dockerCompose.x_aeza_metadata.blocks || [],
        connections: dockerCompose.x_aeza_metadata.connections || []
      };
    }

if (!dockerCompose.services || Object.keys(dockerCompose.services).length === 0) {
      throw new Error('Docker Compose файл должен содержать секцию services');
    }

    const blocks: BlockData[] = [];
    const connections: ConnectionData[] = [];

Object.entries(dockerCompose.services).forEach(([serviceName, service], index) => {
      const serviceData = service as any;

      const originalName = serviceData.labels?.['aeza.original-name'] || serviceName;

      const block: BlockData = {
        id: `service-${serviceName}`,
        type: 'container',
        name: originalName,
        x: 100 + (index % 3) * 300,
        y: 100 + Math.floor(index / 3) * 200,
        width: 200,
        height: 100,
        properties: {
          image: serviceData.image || serviceData.build?.toString() || '',
          ports: Array.isArray(serviceData.ports) ? serviceData.ports : [],
          environment: Array.isArray(serviceData.environment)
            ? serviceData.environment
            : serviceData.environment
              ? Object.entries(serviceData.environment).map(([key, value]) => `${key}=${value}`)
              : [],
          volumes: Array.isArray(serviceData.volumes) ? serviceData.volumes : [],
          networks: Array.isArray(serviceData.networks) ? serviceData.networks : [],
          depends_on: Array.isArray(serviceData.depends_on) ? serviceData.depends_on : [],
          restart: serviceData.restart || 'no',
          command: Array.isArray(serviceData.command)
            ? serviceData.command.join(' ')
            : serviceData.command || '',

          privileged: serviceData.privileged || false,
          readOnly: serviceData.read_only || false,
          user: serviceData.user || '',
          networkMode: serviceData.network_mode || '',
        }
      };

      blocks.push(block);
    });

if (dockerCompose.networks) {
      Object.entries(dockerCompose.networks).forEach(([networkName, network], index) => {
        const networkData = network as any;
        const originalName = networkData.labels?.['aeza.original-name'] || networkName;

        const block: BlockData = {
          id: `network-${networkName}`,
          type: 'network',
          name: originalName,
          x: 100 + (index % 3) * 300,
          y: 300 + Math.floor(index / 3) * 200,
          width: 200,
          height: 100,
          properties: {
            driver: networkData.driver || 'bridge',
            subnet: networkData.ipam?.config?.[0]?.subnet || '',
            gateway: networkData.ipam?.config?.[0]?.gateway || ''
          }
        };

        blocks.push(block);
      });
    }

if (dockerCompose.volumes) {
      Object.entries(dockerCompose.volumes).forEach(([volumeName, volume], index) => {
        const volumeData = volume as any;
        const originalName = volumeData.labels?.['aeza.original-name'] || volumeName;

        const block: BlockData = {
          id: `volume-${volumeName}`,
          type: 'volume',
          name: originalName,
          x: 100 + (index % 3) * 300,
          y: 500 + Math.floor(index / 3) * 200,
          width: 200,
          height: 100,
          properties: {
            driver: volumeData.driver || 'local'
          }
        };

        blocks.push(block);
      });
    }

Object.entries(dockerCompose.services).forEach(([serviceName, service]) => {
      const serviceData2 = service as any;
      if (serviceData2.depends_on && Array.isArray(serviceData2.depends_on)) {
        serviceData2.depends_on.forEach((dep: string) => {
          const connection: ConnectionData = {
            id: `connection-${dep}-${serviceName}`,
            source: `service-${dep}`,
            target: `service-${serviceName}`,
          };
          connections.push(connection);
        });
      }
    });

    return { blocks, connections };
  } catch (error) {
    throw new Error(`Failed to parse Docker Compose file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function convertSchemaToDockerCompose(schema: SchemaData): string {
  try {
    const dockerCompose: DockerComposeFile = {
      version: '3.8',
      services: {},
      networks: {},
      volumes: {}
    };

schema.blocks.forEach(block => {
      if (block.type === 'container') {
        const serviceName = block.name;
        const service: DockerComposeService = {};

if (block.properties.image) {
          service.image = block.properties.image;
        }

if (block.properties.ports && block.properties.ports.length > 0) {
          service.ports = block.properties.ports;
        }

if (block.properties.environment && block.properties.environment.length > 0) {
          service.environment = block.properties.environment;
        }

if (block.properties.volumes && block.properties.volumes.length > 0) {
          service.volumes = block.properties.volumes;
        }

if (block.properties.networks && block.properties.networks.length > 0) {
          service.networks = block.properties.networks;
        }

if (block.properties.command) {
          service.command = block.properties.command;
        }

if (block.properties.restart && block.properties.restart !== 'no') {
          service.restart = block.properties.restart;
        }

if (block.properties.privileged === true) {
          service.privileged = true;
        }
        if (block.properties.readOnly === true) {
          service.read_only = true;
        }
        if (block.properties.user) {
          service.user = block.properties.user;
        }
        if (block.properties.networkMode) {
          service.network_mode = block.properties.networkMode;
        }

        dockerCompose.services[serviceName] = service;
      }
    });

schema.connections.forEach(connection => {
      const sourceBlock = schema.blocks.find(b => b.id === connection.source);
      const targetBlock = schema.blocks.find(b => b.id === connection.target);

      if (sourceBlock && targetBlock && targetBlock.type === 'container') {
        const serviceName = targetBlock.name;
        if (!dockerCompose.services[serviceName].depends_on) {
          dockerCompose.services[serviceName].depends_on = [];
        }
        if (Array.isArray(dockerCompose.services[serviceName].depends_on)) {
          dockerCompose.services[serviceName].depends_on!.push(sourceBlock.name);
        }
      }
    });

Object.values(dockerCompose.services).forEach(service => {
      if (service.depends_on && Array.isArray(service.depends_on) && service.depends_on.length === 0) {
        delete service.depends_on;
      }
    });

    return yaml.dump(dockerCompose, {
      indent: 2,
      lineWidth: -1,
      noRefs: true,
      sortKeys: false
    });
  } catch (error) {
    throw new Error(`Failed to convert schema to Docker Compose: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function validateDockerCompose(content: string): { valid: boolean; error?: string } {
  try {
    const dockerCompose = yaml.load(content) as DockerComposeFile;

    if (!dockerCompose) {
      return { valid: false, error: 'Файл пустой или не является валидным YAML' };
    }

    if (!dockerCompose.services || Object.keys(dockerCompose.services).length === 0) {
      return { valid: false, error: 'Docker Compose файл должен содержать секцию services' };
    }

    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: `Ошибка парсинга YAML: ${error instanceof Error ? error.message : 'Неизвестная ошибка'}`
    };
  }
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      resolve(content);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}
