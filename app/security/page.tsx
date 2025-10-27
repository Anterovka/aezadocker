'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, Eye, AlertTriangle, CheckCircle } from 'lucide-react';
import SecurityAudit from '@/components/SecurityAudit';
import SecurityAuditModal from '@/components/SecurityAuditModal';
import SecurityTipsPanel from '@/components/SecurityTipsPanel';
import { DockerComposeFile } from '@/lib/dockerComposeUtils';
import { useLanguage } from '@/contexts/LanguageContext';

const exampleConfigs = {
  insecure: {
    version: '3.8',
    services: {
      web: {
        image: 'nginx:alpine',
        ports: ['0.0.0.0:80:80', '0.0.0.0:443:443'],
        privileged: true,
        user: 'root',
        environment: [
          'POSTGRES_PASSWORD=password123',
          'API_KEY=secret-key-123'
        ],
        volumes: [
          '/etc:/etc:rw',
          '/var/log:/var/log:rw'
        ],
        network_mode: 'host'
      },
      database: {
        image: 'postgres:13',
        ports: ['5432:5432'],
        environment: {
          POSTGRES_DB: 'myapp',
          POSTGRES_USER: 'admin',
          POSTGRES_PASSWORD: 'admin123'
        },
        volumes: ['postgres_data:/var/lib/postgresql/data']
      }
    },
    volumes: {
      postgres_data: {}
    }
  } as DockerComposeFile,

  secure: {
    version: '3.8',
    services: {
      web: {
        image: 'nginx:alpine',
        ports: ['127.0.0.1:80:80'],
        read_only: true,
        tmpfs: ['/tmp', '/var/cache/nginx'],
        user: '1000:1000',
        environment: [
          'NGINX_HOST=localhost'
        ],
        volumes: [
          './nginx.conf:/etc/nginx/nginx.conf:ro'
        ],
        networks: ['app-network']
      },
      database: {
        image: 'postgres:13',
        environment: {
          POSTGRES_DB: 'myapp',
          POSTGRES_USER: 'app_user',
          POSTGRES_PASSWORD_FILE: '/run/secrets/db_password'
        },
        volumes: ['postgres_data:/var/lib/postgresql/data:rw'],
        networks: ['app-network'],
        secrets: ['db_password']
      }
    },
    volumes: {
      postgres_data: {}
    },
    networks: {
      'app-network': {
        driver: 'bridge'
      }
    },
    secrets: {
      db_password: {
        external: true
      }
    }
  } as DockerComposeFile
};

const SecurityPage: React.FC = () => {
  const { t } = useLanguage();
  const [selectedConfig, setSelectedConfig] = useState<keyof typeof exampleConfigs>('insecure');
  const [auditResult, setAuditResult] = useState<any>(null);

  const handleAuditComplete = (result: any) => {
    setAuditResult(result);
  };

  return (
    <div className="container mx-auto py-4 md:py-8 space-y-4 md:space-y-8 mobile-p-4">
      <div className="text-center space-y-4">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center justify-center gap-2">
          <Shield className="h-6 w-6 md:h-8 md:w-8" />
          {t.security.title}
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto text-sm md:text-base">
          {t.security.description}
        </p>
      </div>

      <Tabs defaultValue="audit" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mobile-tabs">
          <TabsTrigger value="audit" className="mobile-tab">{t.security.tabs.audit}</TabsTrigger>
          <TabsTrigger value="tips" className="mobile-tab">{t.security.tabs.tips}</TabsTrigger>
          <TabsTrigger value="examples" className="mobile-tab">{t.security.tabs.examples}</TabsTrigger>
        </TabsList>

        <TabsContent value="audit" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  {t.security.selectConfig}
                </CardTitle>
                <CardDescription>
                  {t.security.selectConfigDescription}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">{t.security.exampleConfig}</label>
                  <div className="flex gap-2">
                    <Button
                      variant={selectedConfig === 'insecure' ? 'default' : 'outline'}
                      onClick={() => setSelectedConfig('insecure')}
                      className="flex-1"
                    >
                      <AlertTriangle className="h-4 w-4 mr-2" />
                      {t.security.insecure}
                    </Button>
                    <Button
                      variant={selectedConfig === 'secure' ? 'default' : 'outline'}
                      onClick={() => setSelectedConfig('secure')}
                      className="flex-1"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      {t.security.secure}
                    </Button>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-2 text-blue-800 mb-2">
                    <Shield className="h-4 w-4" />
                    <span className="font-medium">{t.security.integrationTitle}</span>
                  </div>
                  <p className="text-blue-700 text-sm">
                    {t.security.integrationDescription}
                  </p>
                </div>

                <SecurityAuditModal
                  dockerCompose={exampleConfigs[selectedConfig]}
                  trigger={
                    <Button className="w-full">
                      <Shield className="h-4 w-4 mr-2" />
                      {t.security.runAudit}
                    </Button>
                  }
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t.security.currentConfig}</CardTitle>
                <CardDescription>
                  {selectedConfig === 'insecure'
                    ? t.security.insecureConfigDescription
                    : t.security.secureConfigDescription
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="bg-gray-100 p-4 rounded text-xs overflow-x-auto max-h-96">
                  <code>{JSON.stringify(exampleConfigs[selectedConfig], null, 2)}</code>
                </pre>
              </CardContent>
            </Card>
          </div>

          <SecurityAudit
            dockerCompose={exampleConfigs[selectedConfig]}
            onAuditComplete={handleAuditComplete}
          />
        </TabsContent>

        <TabsContent value="tips">
          <SecurityTipsPanel />
        </TabsContent>

        <TabsContent value="examples" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                  {t.security.insecureConfigTitle}
                </CardTitle>
                <CardDescription>
                  {t.security.insecureConfigSubtitle}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm">
                    <strong>{t.security.problems}</strong>
                    <ul className="list-disc list-inside mt-2 space-y-1 text-gray-600">
                      <li>{t.security.portBinding}</li>
                      <li>{t.security.dbPortExposed}</li>
                      <li>{t.security.privilegedMode}</li>
                      <li>{t.security.rootUser}</li>
                      <li>{t.security.passwordsInEnv}</li>
                      <li>{t.security.systemMounts}</li>
                      <li>{t.security.hostNetwork}</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  {t.security.secureConfigTitle}
                </CardTitle>
                <CardDescription>
                  {t.security.secureConfigSubtitle}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm">
                    <strong>{t.security.improvements}</strong>
                    <ul className="list-disc list-inside mt-2 space-y-1 text-gray-600">
                      <li>{t.security.limitedPortBinding}</li>
                      <li>{t.security.noDbAccess}</li>
                      <li>{t.security.readOnlyFs}</li>
                      <li>{t.security.nonPrivilegedUser}</li>
                      <li>{t.security.dockerSecrets}</li>
                      <li>{t.security.limitedVolumeAccess}</li>
                      <li>{t.security.isolatedNetwork}</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{t.security.insecureConfigTitle}</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="bg-gray-100 p-4 rounded text-xs overflow-x-auto max-h-96">
                  <code>{JSON.stringify(exampleConfigs.insecure, null, 2)}</code>
                </pre>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t.security.secureConfigTitle}</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="bg-gray-100 p-4 rounded text-xs overflow-x-auto max-h-96">
                  <code>{JSON.stringify(exampleConfigs.secure, null, 2)}</code>
                </pre>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SecurityPage;
