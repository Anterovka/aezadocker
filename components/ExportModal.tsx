'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, Copy, Check, X, Shield, Package, Settings } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import SecurityAuditModal from './SecurityAuditModal';
import PreExportSecurityCheck from './PreExportSecurityCheck';
import { DockerComposeFile } from '@/lib/dockerComposeUtils';
import { generateDeployPackage, DeployConfig, DeployPackage } from '../lib/deployUtils';
import JSZip from 'jszip';

interface Block {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  properties?: any;
}

interface Connection {
  id: string;
  sourceId: string;
  targetId: string;
}

interface ExportModalProps {
  blocks: Block[];
  connections: Connection[];
  onClose: () => void;
}

const ExportModal: React.FC<ExportModalProps> = ({ blocks, connections, onClose }) => {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [exportFormat, setExportFormat] = useState<'docker' | 'json' | 'deploy'>('docker');
  const [showSecurityCheck, setShowSecurityCheck] = useState(false);
  const [skipSecurityCheck, setSkipSecurityCheck] = useState(false);
  const [showDeployConfig, setShowDeployConfig] = useState(false);
  const [deployConfig, setDeployConfig] = useState<DeployConfig>({
    projectName: 'my-project',
    environment: 'production',
    domain: '',
    sslEnabled: false,
    backupEnabled: true,
    monitoringEnabled: true
  });

  const generateDockerCompose = (): any => {
    const services: Record<string, any> = {};
    const networks: Record<string, any> = {};
    const volumes: Record<string, any> = {};
    const configs: Record<string, any> = {};

const sanitizeName = (name: string): string => {
      return name.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    };

const addSecuritySettings = (service: any, block: any) => {
      if (block.properties?.privileged === true) {
        service.privileged = true;
      }
      if (block.properties?.readOnly === true) {
        service.read_only = true;
      }
      if (block.properties?.user) {
        service.user = block.properties.user;
      }
      if (block.properties?.networkMode) {
        service.network_mode = block.properties.networkMode;
      }
      if (block.properties?.environment && Object.keys(block.properties.environment).length > 0) {
        service.environment = {
          ...service.environment,
          ...block.properties.environment
        };
      }
      if (block.properties?.volumes && Array.isArray(block.properties.volumes) && block.properties.volumes.length > 0) {
        service.volumes = [
          ...(service.volumes || []),
          ...block.properties.volumes
        ];
      }
    };

blocks.forEach(block => {
      const blockName = sanitizeName(block.text);

if (block.type === 'container' || block.type === 'service') {
        services[blockName] = {
          image: block.properties?.image || 'nginx:latest',
          container_name: blockName,

          labels: {
            'aeza.original-name': block.text
          }
        };

if (block.properties?.ports && Array.isArray(block.properties.ports) && block.properties.ports.length > 0) {
          services[blockName].ports = block.properties.ports;
        }

if (block.properties?.environment && Object.keys(block.properties.environment).length > 0) {
          services[blockName].environment = block.properties.environment;
        }

if (block.properties?.volumes && Array.isArray(block.properties.volumes) && block.properties.volumes.length > 0) {
          services[blockName].volumes = block.properties.volumes;
        }

if (block.properties?.restart) {
          services[blockName].restart = block.properties.restart;
        } else {
          services[blockName].restart = 'unless-stopped';
        }

if (block.properties?.command) {
          services[blockName].command = block.properties.command;
        }

addSecuritySettings(services[blockName], block);

      } else if (block.type === 'network') {
        networks[blockName] = {
          driver: block.properties?.driver || 'bridge',
          labels: {
            'aeza.original-name': block.text
          }
        };

        if (block.properties?.subnet) {
          networks[blockName].ipam = {
            config: [{
              subnet: block.properties.subnet,
              gateway: block.properties?.gateway || '192.168.1.1'
            }]
          };
        }

      } else if (block.type === 'database') {
        const dbEngine = block.properties?.engine || 'postgres';
        const dbVersion = block.properties?.version || '13';

        services[blockName] = {
          image: `${dbEngine}:${dbVersion}`,
          container_name: blockName,
          environment: {
            POSTGRES_DB: 'app',
            POSTGRES_USER: 'user'

          },
          volumes: [`${blockName}-data:/var/lib/postgresql/data`],
          restart: 'unless-stopped',
          labels: {
            'aeza.original-name': block.text
          }
        };

services[blockName].secrets = [`${blockName}-password`];

if (block.properties?.environment && Object.keys(block.properties.environment).length > 0) {
          services[blockName].environment = {
            ...services[blockName].environment,
            ...block.properties.environment
          };
        }

if (block.properties?.volumes && Array.isArray(block.properties.volumes) && block.properties.volumes.length > 0) {
          services[blockName].volumes = [
            ...services[blockName].volumes,
            ...block.properties.volumes
          ];
        }

addSecuritySettings(services[blockName], block);

        volumes[`${blockName}-data`] = {};

configs[`${blockName}-password`] = {
          external: true,
          name: `${blockName}-password`
        };

      } else if (block.type === 'cache') {
        services[blockName] = {
          image: 'redis:7-alpine',
          container_name: blockName,
          command: 'redis-server --appendonly yes',
          volumes: [`${blockName}-data:/data`],
          restart: 'unless-stopped',
          labels: {
            'aeza.original-name': block.text
          }
        };

addSecuritySettings(services[blockName], block);

        volumes[`${blockName}-data`] = {};

      } else if (block.type === 'message-queue') {
        services[blockName] = {
          image: 'rabbitmq:3-management',
          container_name: blockName,
          environment: {
            RABBITMQ_DEFAULT_USER: 'admin'

          },
          volumes: [`${blockName}-data:/var/lib/rabbitmq`],
          restart: 'unless-stopped',
          labels: {
            'aeza.original-name': block.text
          }
        };

services[blockName].secrets = [`${blockName}-password`];

addSecuritySettings(services[blockName], block);

        volumes[`${blockName}-data`] = {};

configs[`${blockName}-password`] = {
          external: true,
          name: `${blockName}-password`
        };

      } else if (block.type === 'monitoring') {
        services[blockName] = {
          image: 'prom/prometheus:latest',
          container_name: blockName,
          volumes: [
            './prometheus.yml:/etc/prometheus/prometheus.yml',
            `${blockName}-data:/prometheus`
          ],
          command: '--config.file=/etc/prometheus/prometheus.yml',
          restart: 'unless-stopped',
          labels: {
            'aeza.original-name': block.text
          }
        };

addSecuritySettings(services[blockName], block);

        volumes[`${blockName}-data`] = {};

      } else if (block.type === 'object-storage') {
        services[blockName] = {
          image: 'minio/minio:latest',
          container_name: blockName,
          command: 'server /data --console-address ":9001"',
          environment: {
            MINIO_ROOT_USER: 'admin'

          },
          volumes: [`${blockName}-data:/data`],
          restart: 'unless-stopped',
          labels: {
            'aeza.original-name': block.text
          }
        };

services[blockName].secrets = [`${blockName}-password`];

addSecuritySettings(services[blockName], block);

        volumes[`${blockName}-data`] = {};

configs[`${blockName}-password`] = {
          external: true,
          name: `${blockName}-password`
        };

      } else if (block.type === 'logging') {
        services[blockName] = {
          image: 'elasticsearch:8.11.0',
          container_name: blockName,
          environment: {
            'discovery.type': 'single-node',
            'xpack.security.enabled': 'false'
          },
          volumes: [`${blockName}-data:/usr/share/elasticsearch/data`],
          restart: 'unless-stopped',
          labels: {
            'aeza.original-name': block.text
          }
        };

addSecuritySettings(services[blockName], block);

        volumes[`${blockName}-data`] = {};

      } else if (block.type === 'proxy') {
        services[blockName] = {
          image: 'nginx:alpine',
          container_name: blockName,
          ports: ['80:80', '443:443'],
          volumes: [
            './nginx.conf:/etc/nginx/nginx.conf',
            `${blockName}-data:/etc/nginx/conf.d`
          ],
          restart: 'unless-stopped',
          labels: {
            'aeza.original-name': block.text
          }
        };

addSecuritySettings(services[blockName], block);

        volumes[`${blockName}-data`] = {};

      } else if (block.type === 'api-gateway') {
        services[blockName] = {
          image: 'kong:latest',
          container_name: blockName,
          environment: {
            KONG_DATABASE: 'off',
            KONG_DECLARATIVE_CONFIG: '/kong/declarative/kong.yml'
          },
          volumes: [`${blockName}-data:/kong/declarative`],
          restart: 'unless-stopped',
          labels: {
            'aeza.original-name': block.text
          }
        };

addSecuritySettings(services[blockName], block);

        volumes[`${blockName}-data`] = {};

      } else if (block.type === 'volume') {
        volumes[blockName] = {
          labels: {
            'aeza.original-name': block.text
          }
        };

      } else if (block.type === 'config') {
        configs[blockName] = {
          file: `./configs/${blockName}.conf`,
          labels: {
            'aeza.original-name': block.text
          }
        };
      }
    });

Object.keys(services).forEach(serviceName => {
      const serviceBlock = blocks.find(b => sanitizeName(b.text) === serviceName);
      if (!serviceBlock) return;

const dependencies = connections
        .filter(conn => conn.targetId === serviceBlock.id)
        .map(conn => {
          const sourceBlock = blocks.find(b => b.id === conn.sourceId);
          return sourceBlock ? sanitizeName(sourceBlock.text) : null;
        })
        .filter(Boolean) as string[];

      if (dependencies.length > 0) {
        services[serviceName].depends_on = dependencies;
      }

const connectedNetworks = connections
        .filter(conn => conn.sourceId === serviceBlock.id || conn.targetId === serviceBlock.id)
        .map(conn => {
          const otherBlock = blocks.find(b => b.id === (conn.sourceId === serviceBlock.id ? conn.targetId : conn.sourceId));
          return otherBlock?.type === 'network' ? sanitizeName(otherBlock.text) : null;
        })
        .filter(Boolean) as string[];

      if (connectedNetworks.length > 0) {
        services[serviceName].networks = [...new Set(connectedNetworks)];
      }
    });

    const result: any = {
      version: '3.8',
      services: Object.keys(services).length > 0 ? services : undefined,

      x_aeza_metadata: {
        blocks: blocks.map(block => ({
          id: block.id,
          type: block.type,
          text: block.text,
          x: block.x,
          y: block.y,
          width: block.width,
          height: block.height,
          properties: block.properties
        })),
        connections: connections.map(conn => ({
          id: conn.id,
          sourceId: conn.sourceId,
          targetId: conn.targetId
        }))
      }
    };

    if (Object.keys(networks).length > 0) {
      result.networks = networks;
    }

    if (Object.keys(volumes).length > 0) {
      result.volumes = volumes;
    }

    if (Object.keys(configs).length > 0) {
      result.configs = configs;
    }

const secrets: Record<string, any> = {};
    Object.keys(configs).forEach(configName => {
      if (configName.includes('-password')) {
        secrets[configName] = {
          external: true,
          name: configName
        };
      }
    });

    if (Object.keys(secrets).length > 0) {
      result.secrets = secrets;
    }

    return result;
  };

  const convertToYaml = (obj: any, indent = 0): string => {
    let yaml = '';
    const spaces = '  '.repeat(indent);

    for (const [key, value] of Object.entries(obj)) {
      if (value === null || value === undefined) continue;

      if (typeof value === 'object' && !Array.isArray(value)) {
        yaml += `${spaces}${key}:\n`;
        yaml += convertToYaml(value, indent + 1);
      } else if (Array.isArray(value)) {
        yaml += `${spaces}${key}:\n`;
        value.forEach(item => {
          if (typeof item === 'object') {
            yaml += `${spaces}  -\n`;
            yaml += convertToYaml(item, indent + 2);
          } else {
            yaml += `${spaces}  - ${item}\n`;
          }
        });
      } else {
        yaml += `${spaces}${key}: ${value}\n`;
      }
    }

    return yaml;
  };

const generateDeployPackageFiles = (): DeployPackage => {
    const dockerCompose = generateDockerCompose();
    return generateDeployPackage(dockerCompose as DockerComposeFile, deployConfig);
  };

  const downloadDeployPackage = async () => {
    const deployPackage = generateDeployPackageFiles();
    const projectName = deployConfig.projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-');

const zip = new JSZip();

zip.file('docker-compose.yml', deployPackage.dockerCompose);
    zip.file('Dockerfile', deployPackage.dockerfile);
    zip.file('deploy.sh', deployPackage.deployScript);
    if (deployPackage.backupScript) {
      zip.file('backup.sh', deployPackage.backupScript);
    }
    if (deployPackage.nginxConfig) {
      zip.file('nginx.conf', deployPackage.nginxConfig);
    }
    zip.file('README.md', deployPackage.readme);

try {
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${projectName}-deploy-package.zip`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Ошибка при создании ZIP архива:', error);
      alert('Ошибка при создании ZIP архива. Попробуйте еще раз.');
    }
  };

  const handleDownload = () => {
    if (exportFormat === 'docker' && !skipSecurityCheck) {
      setShowSecurityCheck(true);
      return;
    }

    if (exportFormat === 'deploy') {
      downloadDeployPackage();
      return;
    }

    performDownload();
  };

  const performDownload = () => {
    let content: string;
    let filename: string;
    let mimeType: string;

    if (exportFormat === 'docker') {
      const dockerCompose = generateDockerCompose();
      content = convertToYaml(dockerCompose);
      filename = 'docker-compose.yml';
      mimeType = 'text/yaml';
    } else if (exportFormat === 'json') {
      const jsonContent = {
        blocks,
        connections,
        exportedAt: new Date().toISOString()
      };
      content = JSON.stringify(jsonContent, null, 2);
      filename = 'export.json';
      mimeType = 'application/json';
    } else {

      return;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSecurityCheckProceed = () => {
    setShowSecurityCheck(false);
    performDownload();
  };

  const handleSecurityCheckExportAnyway = () => {
    setShowSecurityCheck(false);
    setSkipSecurityCheck(true);
    performDownload();
  };

  const handleSecurityCheckClose = () => {
    setShowSecurityCheck(false);
  };

  const handleCopy = async () => {
    let content: string;

    if (exportFormat === 'docker') {
      const dockerCompose = generateDockerCompose();
      content = convertToYaml(dockerCompose);
    } else if (exportFormat === 'json') {
      const jsonContent = {
        blocks,
        connections,
        exportedAt: new Date().toISOString()
      };
      content = JSON.stringify(jsonContent, null, 2);
    } else if (exportFormat === 'deploy') {
      const deployPackage = generateDeployPackageFiles();
      content = `# Deploy Package для ${deployConfig.projectName}\n\n` +
        `## Docker Compose\n\`\`\`yaml\n${deployPackage.dockerCompose}\n\`\`\`\n\n` +
        `## Dockerfile\n\`\`\`dockerfile\n${deployPackage.dockerfile}\n\`\`\`\n\n` +
        `## Deploy Script\n\`\`\`bash\n${deployPackage.deployScript}\n\`\`\`\n\n` +
        `## Backup Script\n\`\`\`bash\n${deployPackage.backupScript}\n\`\`\`\n\n` +
        `## Nginx Config\n\`\`\`nginx\n${deployPackage.nginxConfig}\n\`\`\`\n\n` +
        `## README\n\`\`\`markdown\n${deployPackage.readme}\n\`\`\``;
    } else {
      return;
    }

    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const dockerCompose = generateDockerCompose();
  const yamlContent = convertToYaml(dockerCompose);
  const jsonContent = JSON.stringify({ blocks, connections, exportedAt: new Date().toISOString() }, null, 2);
  const deployPackage = exportFormat === 'deploy' ? generateDeployPackageFiles() : null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Download className="w-5 h-5" />
                {t.export.title}
              </CardTitle>
              <CardDescription>
                {t.export.description}
              </CardDescription>
            </div>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-muted"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden flex flex-col space-y-4">
          {}
          <div className="flex gap-2 border-b">
            <button
              onClick={() => setExportFormat('docker')}
              className={`px-4 py-2 font-medium transition-colors ${
                exportFormat === 'docker'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t.export.dockerCompose}
            </button>
            <button
              onClick={() => setExportFormat('json')}
              className={`px-4 py-2 font-medium transition-colors ${
                exportFormat === 'json'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t.export.json}
            </button>
            <button
              onClick={() => setExportFormat('deploy')}
              className={`px-4 py-2 font-medium transition-colors ${
                exportFormat === 'deploy'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Package className="w-4 h-4 mr-2 inline" />
              Deploy Package
            </button>
          </div>

          {}
          <div className="flex-1 overflow-auto">
            {exportFormat === 'deploy' ? (
              <div className="space-y-4">
                {}
                <div className="bg-muted rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">Конфигурация деплоя</h3>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowDeployConfig(!showDeployConfig)}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Настройки
                    </Button>
                  </div>

                  {showDeployConfig && (
                    <div className="space-y-4 mb-4 p-4 bg-background rounded border">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium">Название проекта</label>
                          <input
                            type="text"
                            value={deployConfig.projectName}
                            onChange={(e) => setDeployConfig({...deployConfig, projectName: e.target.value})}
                            className="w-full mt-1 px-3 py-2 border rounded-md"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium">Окружение</label>
                          <select
                            value={deployConfig.environment}
                            onChange={(e) => setDeployConfig({...deployConfig, environment: e.target.value as any})}
                            className="w-full mt-1 px-3 py-2 border rounded-md"
                          >
                            <option value="development">Development</option>
                            <option value="staging">Staging</option>
                            <option value="production">Production</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Домен</label>
                          <input
                            type="text"
                            value={deployConfig.domain}
                            onChange={(e) => setDeployConfig({...deployConfig, domain: e.target.value})}
                            placeholder="example.com"
                            className="w-full mt-1 px-3 py-2 border rounded-md"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={deployConfig.sslEnabled}
                              onChange={(e) => setDeployConfig({...deployConfig, sslEnabled: e.target.checked})}
                              className="mr-2"
                            />
                            SSL/TLS
                          </label>
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={deployConfig.backupEnabled}
                              onChange={(e) => setDeployConfig({...deployConfig, backupEnabled: e.target.checked})}
                              className="mr-2"
                            />
                            Резервное копирование
                          </label>
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={deployConfig.monitoringEnabled}
                              onChange={(e) => setDeployConfig({...deployConfig, monitoringEnabled: e.target.checked})}
                              className="mr-2"
                            />
                            Мониторинг
                          </label>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="text-sm text-muted-foreground">
                    <p><strong>Проект:</strong> {deployConfig.projectName}</p>
                    <p><strong>Окружение:</strong> {deployConfig.environment}</p>
                    <p><strong>Домен:</strong> {deployConfig.domain || 'localhost'}</p>
                    <p><strong>SSL:</strong> {deployConfig.sslEnabled ? 'Включен' : 'Отключен'}</p>
                    <p><strong>Резервное копирование:</strong> {deployConfig.backupEnabled ? 'Включено' : 'Отключено'}</p>
                    <p><strong>Мониторинг:</strong> {deployConfig.monitoringEnabled ? 'Включен' : 'Отключен'}</p>
                  </div>
                </div>

                {}
                <div className="bg-muted rounded-lg p-4">
                  <h3 className="text-lg font-semibold mb-4">Предварительный просмотр пакета</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      <span>docker-compose.yml</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      <span>Dockerfile</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      <span>deploy.sh</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      <span>backup.sh</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      <span>nginx.conf</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      <span>README.md</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-muted rounded-lg p-4">
                <pre className="text-sm text-foreground whitespace-pre-wrap font-mono">
                  {exportFormat === 'docker' ? yamlContent : jsonContent}
                </pre>
              </div>
            )}
          </div>

          {}
          <div className="space-y-3">
            {exportFormat === 'docker' && !skipSecurityCheck && (
              <div className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50 p-2 rounded">
                <Shield className="h-4 w-4" />
                <span>{t.exportModal.securityCheckBeforeExport}</span>
              </div>
            )}
            {exportFormat === 'deploy' && (
              <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-2 rounded">
                <Package className="h-4 w-4" />
                <span>{t.exportModal.deployPackageCreated}</span>
              </div>
            )}
            <div className="flex gap-2 shrink-0">
              <Button onClick={handleDownload} className="flex-1">
                <Download className="w-4 h-4 mr-2" />
                {exportFormat === 'deploy' ? t.exportModal.downloadZipArchive :
                 exportFormat === 'docker' ? `${t.export.downloadFile} YAML` :
                 `${t.export.downloadFile} JSON`}
              </Button>
              <Button variant="outline" onClick={handleCopy}>
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? t.export.copied : t.export.copyCode}
              </Button>
              {exportFormat === 'docker' && (
                <SecurityAuditModal
                  dockerCompose={dockerCompose as DockerComposeFile}
                  trigger={
                    <Button variant="outline">
                      <Shield className="w-4 h-4 mr-2" />
                      {t.exportModal.security}
                    </Button>
                  }
                />
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {}
      <PreExportSecurityCheck
        dockerCompose={dockerCompose as DockerComposeFile}
        isOpen={showSecurityCheck}
        onClose={handleSecurityCheckClose}
        onProceedWithExport={handleSecurityCheckProceed}
        onExportAnyway={handleSecurityCheckExportAnyway}
      />
    </div>
  );
};

export default ExportModal;
