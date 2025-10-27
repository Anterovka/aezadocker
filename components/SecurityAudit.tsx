'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle, Shield, Eye, AlertTriangle, Info } from 'lucide-react';
import { DockerComposeFile, DockerComposeService } from '@/lib/dockerComposeUtils';

export interface SecurityIssue {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  recommendation: string;
  service?: string;
  affectedProperty?: string;
}

export interface SecurityAuditResult {
  score: number;
  totalIssues: number;
  criticalIssues: number;
  warningIssues: number;
  infoIssues: number;
  issues: SecurityIssue[];
}

interface SecurityAuditProps {
  dockerCompose: DockerComposeFile;
  onAuditComplete?: (result: SecurityAuditResult) => void;
}

const SecurityAudit: React.FC<SecurityAuditProps> = ({ dockerCompose, onAuditComplete }) => {
  const [auditResult, setAuditResult] = useState<SecurityAuditResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<SecurityIssue | null>(null);

  const runSecurityAudit = async () => {
    setIsRunning(true);

await new Promise(resolve => setTimeout(resolve, 1500));

    const issues: SecurityIssue[] = [];

issues.push(...checkPortExposure(dockerCompose));

issues.push(...checkPublicIPs(dockerCompose));

issues.push(...checkContainerPrivileges(dockerCompose));

issues.push(...checkEnvironmentVariables(dockerCompose));

issues.push(...checkVolumeSecurity(dockerCompose));

issues.push(...checkNetworkSecurity(dockerCompose));

    const criticalIssues = issues.filter(issue => issue.type === 'critical').length;
    const warningIssues = issues.filter(issue => issue.type === 'warning').length;
    const infoIssues = issues.filter(issue => issue.type === 'info').length;

const score = Math.max(0, 100 - (criticalIssues * 20) - (warningIssues * 10) - (infoIssues * 2));

    const result: SecurityAuditResult = {
      score,
      totalIssues: issues.length,
      criticalIssues,
      warningIssues,
      infoIssues,
      issues
    };

    setAuditResult(result);
    onAuditComplete?.(result);
    setIsRunning(false);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getIssueIcon = (type: SecurityIssue['type']) => {
    switch (type) {
      case 'critical':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'info':
        return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  const getIssueBadgeColor = (type: SecurityIssue['type']) => {
    switch (type) {
      case 'critical':
        return 'bg-red-100 text-red-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'info':
        return 'bg-blue-100 text-blue-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Проверка безопасности Docker Compose
          </CardTitle>
          <CardDescription>
            Интерактивная проверка безопасности конфигурации контейнеров с подсказками и рекомендациями
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={runSecurityAudit}
            disabled={isRunning}
            className="w-full"
          >
            {isRunning ? 'Выполняется проверка...' : 'Запустить проверку безопасности'}
          </Button>
        </CardContent>
      </Card>

      {auditResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Результаты проверки безопасности</span>
              <Badge className={`${getScoreBadgeColor(auditResult.score)} text-lg px-3 py-1`}>
                {auditResult.score}/100
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center">
                <div className={`text-2xl font-bold ${getScoreColor(auditResult.score)}`}>
                  {auditResult.score}
                </div>
                <div className="text-sm text-gray-600">Общая оценка</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {auditResult.criticalIssues}
                </div>
                <div className="text-sm text-gray-600">Критические</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {auditResult.warningIssues}
                </div>
                <div className="text-sm text-gray-600">Предупреждения</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {auditResult.infoIssues}
                </div>
                <div className="text-sm text-gray-600">Информационные</div>
              </div>
            </div>

            {auditResult.issues.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold">Найденные проблемы:</h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {auditResult.issues.map((issue) => (
                    <div
                      key={issue.id}
                      className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => setSelectedIssue(issue)}
                    >
                      <div className="flex items-start gap-3">
                        {getIssueIcon(issue.type)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-medium">{issue.title}</h4>
                            <Badge className={getIssueBadgeColor(issue.type)}>
                              {issue.type === 'critical' ? 'Критическая' :
                               issue.type === 'warning' ? 'Предупреждение' : 'Информация'}
                            </Badge>
                            {issue.service && (
                              <Badge variant="outline" className="text-xs">
                                {issue.service}
                              </Badge>
                            )}
                          </div>

                          <div className="space-y-2">
                            <div>
                              <p className="text-sm text-gray-600 mb-1">
                                <strong>Описание:</strong> {issue.description}
                              </p>
                            </div>

                            <div className="bg-blue-50 border border-blue-200 rounded p-3">
                              <div className="flex items-start gap-2">
                                <div className="text-blue-600 font-medium text-sm">💡 Рекомендация:</div>
                              </div>
                              <p className="text-blue-800 text-sm mt-1">{issue.recommendation}</p>
                            </div>

                            {issue.affectedProperty && (
                              <div className="bg-gray-50 border border-gray-200 rounded p-2">
                                <div className="text-xs text-gray-600 mb-1">
                                  <strong>Затронутое свойство:</strong>
                                </div>
                                <code className="text-xs bg-white px-2 py-1 rounded border">
                                  {issue.affectedProperty}
                                </code>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded">
                  <div className="text-sm text-gray-600">
                    <strong>Всего найдено:</strong> {auditResult.issues.length} проблем
                    {auditResult.criticalIssues > 0 && (
                      <span className="text-red-600 ml-2">
                        ({auditResult.criticalIssues} критических)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {auditResult.issues.length === 0 && (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-green-600 mb-2">
                  Отлично! Проблем безопасности не найдено
                </h3>
                <p className="text-gray-600">
                  Ваша конфигурация Docker Compose соответствует рекомендациям безопасности
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {selectedIssue && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getIssueIcon(selectedIssue.type)}
              Детали проблемы: {selectedIssue.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Описание:</h4>
                <p className="text-gray-600">{selectedIssue.description}</p>
              </div>

              <div>
                <h4 className="font-medium mb-2">Рекомендация:</h4>
                <p className="text-blue-600">{selectedIssue.recommendation}</p>
              </div>

              {selectedIssue.service && (
                <div>
                  <h4 className="font-medium mb-2">Затронутый сервис:</h4>
                  <Badge variant="outline">{selectedIssue.service}</Badge>
                </div>
              )}

              {selectedIssue.affectedProperty && (
                <div>
                  <h4 className="font-medium mb-2">Затронутое свойство:</h4>
                  <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                    {selectedIssue.affectedProperty}
                  </code>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <Button variant="outline" onClick={() => setSelectedIssue(null)}>
                Закрыть
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

function checkPortExposure(dockerCompose: DockerComposeFile): SecurityIssue[] {
  const issues: SecurityIssue[] = [];

  if (!dockerCompose.services) return issues;

  Object.entries(dockerCompose.services).forEach(([serviceName, service]) => {
    if (service.ports) {
      service.ports.forEach(portMapping => {
        const [hostPort, containerPort] = portMapping.split(':');

if (hostPort === '0.0.0.0' || hostPort === '*') {
          issues.push({
            id: `port-exposure-${serviceName}-${hostPort}`,
            type: 'critical',
            title: 'Проброс портов на все интерфейсы',
            description: `Сервис ${serviceName} пробрасывает порт ${containerPort} на все сетевые интерфейсы (${hostPort}). Это означает, что сервис доступен из любой сети.`,
            recommendation: `В схеме AEZA: 1) Выберите блок "${serviceName}" 2) В панели свойств найдите поле "Порты" 3) Удалите порт ${containerPort} из списка или замените на безопасный порт (например, 8080 вместо 80)`,
            service: serviceName,
            affectedProperty: `ports: ["${portMapping}"]`
          });
        }

const privilegedPorts = ['22', '23', '25', '53', '80', '443', '993', '995'];
        if (privilegedPorts.includes(containerPort)) {
          issues.push({
            id: `privileged-port-${serviceName}-${containerPort}`,
            type: 'warning',
            title: 'Использование привилегированного порта',
            description: `Сервис ${serviceName} использует привилегированный порт ${containerPort}`,
            recommendation: 'Убедитесь, что это необходимо и что сервис имеет соответствующие права',
            service: serviceName,
            affectedProperty: `ports: ["${portMapping}"]`
          });
        }

const dbPorts = ['3306', '5432', '6379', '27017', '1433'];
        if (dbPorts.includes(containerPort)) {
          issues.push({
            id: `db-port-exposure-${serviceName}-${containerPort}`,
            type: 'critical',
            title: 'Проброс порта базы данных',
            description: `Сервис ${serviceName} пробрасывает порт базы данных ${containerPort} наружу`,
            recommendation: 'Удалите проброс порта базы данных и используйте внутреннюю сеть Docker',
            service: serviceName,
            affectedProperty: `ports: ["${portMapping}"]`
          });
        }
      });
    }
  });

  return issues;
}

function checkPublicIPs(dockerCompose: DockerComposeFile): SecurityIssue[] {
  const issues: SecurityIssue[] = [];

  if (!dockerCompose.services) return issues;

  Object.entries(dockerCompose.services).forEach(([serviceName, service]) => {
    if (service.environment) {
      const envVars = Array.isArray(service.environment)
        ? service.environment
        : Object.entries(service.environment).map(([key, value]) => `${key}=${value}`);

      envVars.forEach(envVar => {
        const [key, value] = envVar.split('=');

if (value && /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(value)) {
          const ipParts = value.split('.').map(Number);
          const isPrivate = (
            (ipParts[0] === 10) ||
            (ipParts[0] === 172 && ipParts[1] >= 16 && ipParts[1] <= 31) ||
            (ipParts[0] === 192 && ipParts[1] === 168)
          );

          if (!isPrivate) {
            issues.push({
              id: `public-ip-${serviceName}-${key}`,
              type: 'warning',
              title: 'Публичный IP-адрес в переменных окружения',
              description: `Сервис ${serviceName} содержит публичный IP-адрес ${value} в переменной ${key}`,
              recommendation: 'Используйте приватные IP-адреса или переменные окружения для конфигурации',
              service: serviceName,
              affectedProperty: `environment: ["${envVar}"]`
            });
          }
        }
      });
    }
  });

  return issues;
}

function checkContainerPrivileges(dockerCompose: DockerComposeFile): SecurityIssue[] {
  const issues: SecurityIssue[] = [];

  if (!dockerCompose.services) return issues;

  Object.entries(dockerCompose.services).forEach(([serviceName, service]) => {

    if (service.privileged === true) {
      issues.push({
        id: `privileged-mode-${serviceName}`,
        type: 'critical',
        title: 'Контейнер запущен в привилегированном режиме',
        description: `Сервис ${serviceName} запущен с флагом privileged=true`,
        recommendation: 'Избегайте использования privileged режима. Используйте specific capabilities вместо этого',
        service: serviceName,
        affectedProperty: 'privileged: true'
      });
    }

if (service.user === 'root' || service.user === '0') {
      issues.push({
        id: `root-user-${serviceName}`,
        type: 'warning',
        title: 'Контейнер запущен от имени root',
        description: `Сервис ${serviceName} запущен от имени пользователя root`,
        recommendation: 'Создайте и используйте непривилегированного пользователя для запуска контейнера',
        service: serviceName,
        affectedProperty: `user: "${service.user}"`
      });
    }

if (service.read_only !== true) {
      issues.push({
        id: `read-only-fs-${serviceName}`,
        type: 'info',
        title: 'Файловая система не только для чтения',
        description: `Сервис ${serviceName} не использует read_only файловую систему`,
        recommendation: 'Рассмотрите возможность использования read_only: true для повышения безопасности',
        service: serviceName,
        affectedProperty: 'read_only: false (по умолчанию)'
      });
    }
  });

  return issues;
}

function checkEnvironmentVariables(dockerCompose: DockerComposeFile): SecurityIssue[] {
  const issues: SecurityIssue[] = [];

  if (!dockerCompose.services) return issues;

  Object.entries(dockerCompose.services).forEach(([serviceName, service]) => {
    if (service.environment) {
      const envVars = Array.isArray(service.environment)
        ? service.environment
        : Object.entries(service.environment).map(([key, value]) => `${key}=${value}`);

      envVars.forEach(envVar => {
        const [key, value] = envVar.split('=');

const passwordKeys = ['password', 'passwd', 'pwd', 'secret', 'key', 'token'];
        if (passwordKeys.some(pwdKey => key.toLowerCase().includes(pwdKey))) {
          issues.push({
            id: `password-env-${serviceName}-${key}`,
            type: 'critical',
            title: 'Пароль в переменных окружения',
            description: `Сервис ${serviceName} содержит пароль в переменной ${key}`,
            recommendation: 'Используйте Docker secrets или внешние системы управления секретами',
            service: serviceName,
            affectedProperty: `environment: ["${envVar}"]`
          });
        }

if (value && value.length < 8) {
          issues.push({
            id: `weak-password-${serviceName}-${key}`,
            type: 'warning',
            title: 'Слабый пароль',
            description: `Сервис ${serviceName} использует короткий пароль в переменной ${key}`,
            recommendation: 'Используйте пароли длиной не менее 8 символов с различными типами символов',
            service: serviceName,
            affectedProperty: `environment: ["${envVar}"]`
          });
        }
      });
    }
  });

  return issues;
}

function checkVolumeSecurity(dockerCompose: DockerComposeFile): SecurityIssue[] {
  const issues: SecurityIssue[] = [];

  if (!dockerCompose.services) return issues;

  Object.entries(dockerCompose.services).forEach(([serviceName, service]) => {
    if (service.volumes) {
      service.volumes.forEach(volume => {

        const systemPaths = ['/etc', '/usr', '/bin', '/sbin', '/var/log', '/proc', '/sys'];
        if (systemPaths.some(path => volume.includes(path))) {
          issues.push({
            id: `system-volume-${serviceName}-${volume}`,
            type: 'critical',
            title: 'Монтирование системной директории',
            description: `Сервис ${serviceName} монтирует системную директорию ${volume}`,
            recommendation: 'Избегайте монтирования системных директорий. Используйте только необходимые данные',
            service: serviceName,
            affectedProperty: `volumes: ["${volume}"]`
          });
        }

if (volume.includes(':rw') || !volume.includes(':ro')) {
          issues.push({
            id: `writable-volume-${serviceName}-${volume}`,
            type: 'warning',
            title: 'Том с правами записи',
            description: `Сервис ${serviceName} монтирует том ${volume} с правами записи`,
            recommendation: 'Рассмотрите возможность использования :ro (только для чтения) если это возможно',
            service: serviceName,
            affectedProperty: `volumes: ["${volume}"]`
          });
        }
      });
    }
  });

  return issues;
}

function checkNetworkSecurity(dockerCompose: DockerComposeFile): SecurityIssue[] {
  const issues: SecurityIssue[] = [];

if (dockerCompose.services) {
    Object.entries(dockerCompose.services).forEach(([serviceName, service]) => {
      if (service.network_mode === 'host') {
        issues.push({
          id: `host-network-${serviceName}`,
          type: 'critical',
          title: 'Использование host сети',
          description: `Сервис ${serviceName} использует host сеть`,
          recommendation: 'Избегайте использования host сети. Создайте отдельную Docker сеть',
          service: serviceName,
          affectedProperty: 'network_mode: "host"'
        });
      }
    });
  }

  return issues;
}

export default SecurityAudit;
