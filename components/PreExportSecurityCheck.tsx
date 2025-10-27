'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle, Shield, AlertTriangle, Info, Download, X } from 'lucide-react';
import { DockerComposeFile } from '@/lib/dockerComposeUtils';

interface SecurityIssue {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  recommendation: string;
  service?: string;
  affectedProperty?: string;
}

interface PreExportSecurityCheckProps {
  dockerCompose: DockerComposeFile;
  isOpen: boolean;
  onClose: () => void;
  onProceedWithExport: () => void;
  onExportAnyway: () => void;
}

const PreExportSecurityCheck: React.FC<PreExportSecurityCheckProps> = ({
  dockerCompose,
  isOpen,
  onClose,
  onProceedWithExport,
  onExportAnyway
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [issues, setIssues] = useState<SecurityIssue[]>([]);
  const [hasScanned, setHasScanned] = useState(false);

  const runSecurityScan = async () => {
    setIsScanning(true);

await new Promise(resolve => setTimeout(resolve, 1000));

    const foundIssues: SecurityIssue[] = [];

foundIssues.push(...checkPortExposure(dockerCompose));

foundIssues.push(...checkPublicIPs(dockerCompose));

foundIssues.push(...checkContainerPrivileges(dockerCompose));

foundIssues.push(...checkEnvironmentVariables(dockerCompose));

foundIssues.push(...checkVolumeSecurity(dockerCompose));

foundIssues.push(...checkNetworkSecurity(dockerCompose));

    setIssues(foundIssues);
    setHasScanned(true);
    setIsScanning(false);
  };

  const criticalIssues = issues.filter(issue => issue.type === 'critical').length;
  const warningIssues = issues.filter(issue => issue.type === 'warning').length;
  const infoIssues = issues.filter(issue => issue.type === 'info').length;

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

  const handleProceed = () => {
    if (criticalIssues === 0) {
      onProceedWithExport();
    } else {
      onExportAnyway();
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Проверка безопасности перед экспортом
          </DialogTitle>
          <DialogDescription>
            Рекомендуется проверить конфигурацию на предмет уязвимостей безопасности перед экспортом
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {!hasScanned ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Запустить проверку безопасности
                </CardTitle>
                <CardDescription>
                  Проверьте конфигурацию Docker Compose на предмет потенциальных проблем безопасности
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={runSecurityScan}
                  disabled={isScanning}
                  className="w-full"
                >
                  {isScanning ? 'Выполняется проверка...' : 'Запустить проверку безопасности'}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Результаты проверки безопасности</span>
                    <div className="flex gap-2">
                      {criticalIssues > 0 && (
                        <Badge className="bg-red-100 text-red-800">
                          {criticalIssues} критических
                        </Badge>
                      )}
                      {warningIssues > 0 && (
                        <Badge className="bg-yellow-100 text-yellow-800">
                          {warningIssues} предупреждений
                        </Badge>
                      )}
                      {infoIssues > 0 && (
                        <Badge className="bg-blue-100 text-blue-800">
                          {infoIssues} информационных
                        </Badge>
                      )}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {issues.length === 0 ? (
                    <div className="text-center py-8">
                      <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-green-600 mb-2">
                        Отлично! Проблем безопасности не найдено
                      </h3>
                      <p className="text-gray-600">
                        Ваша конфигурация готова к экспорту
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold">Найденные проблемы:</h3>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {issues.map((issue) => (
                          <div
                            key={issue.id}
                            className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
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
                          <strong>Всего найдено:</strong> {issues.length} проблем
                          {criticalIssues > 0 && (
                            <span className="text-red-600 ml-2">
                              ({criticalIssues} критических)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {}
              {criticalIssues > 0 && (
                <Card className="border-red-200 bg-red-50">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 text-red-800 mb-2">
                      <AlertCircle className="h-5 w-5" />
                      <span className="font-semibold">
                        Обнаружены критические проблемы безопасности!
                      </span>
                    </div>
                    <p className="text-red-700 text-sm">
                      Рекомендуется исправить критические проблемы перед развертыванием в продакшене.
                      Вы можете продолжить экспорт, но учтите риски безопасности.
                    </p>
                  </CardContent>
                </Card>
              )}

              {}
              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={onClose}>
                  Отмена
                </Button>
                {criticalIssues > 0 && (
                  <Button variant="outline" onClick={handleProceed}>
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    Экспортировать несмотря на проблемы
                  </Button>
                )}
                <Button onClick={handleProceed}>
                  <Download className="h-4 w-4 mr-2" />
                  {criticalIssues === 0 ? 'Экспортировать' : 'Продолжить экспорт'}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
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
            description: `Сервис ${serviceName} пробрасывает порт базы данных ${containerPort} наружу. Это создает серьезную угрозу безопасности.`,
            recommendation: `В схеме AEZA: 1) Выберите блок "${serviceName}" 2) В панели свойств найдите поле "Порты" 3) Удалите порт ${containerPort} из списка полностью 4) База данных будет доступна только внутри Docker сети`,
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
        description: `Сервис ${serviceName} запущен с флагом privileged=true. Это дает контейнеру полный доступ к хосту, что крайне опасно.`,
        recommendation: `В схеме AEZA: 1) Выберите блок "${serviceName}" 2) В панели свойств найдите раздел "Настройки безопасности" 3) Отключите переключатель "Привилегированный режим"`,
        service: serviceName,
        affectedProperty: 'privileged: true'
      });
    }

if (service.user === 'root' || service.user === '0') {
      issues.push({
        id: `root-user-${serviceName}`,
        type: 'warning',
        title: 'Контейнер запущен от имени root',
        description: `Сервис ${serviceName} запущен от имени пользователя root. Это создает дополнительные риски безопасности.`,
        recommendation: `В схеме AEZA: 1) Выберите блок "${serviceName}" 2) В панели свойств найдите раздел "Настройки безопасности" 3) В поле "Пользователь" введите "1000:1000" или другого непривилегированного пользователя`,
        service: serviceName,
        affectedProperty: `user: "${service.user}"`
      });
    }

if (service.read_only !== true) {
      issues.push({
        id: `read-only-fs-${serviceName}`,
        type: 'info',
        title: 'Файловая система не только для чтения',
        description: `Сервис ${serviceName} не использует read_only файловую систему. Это может создать дополнительные риски безопасности.`,
        recommendation: `В схеме AEZA: 1) Выберите блок "${serviceName}" 2) В панели свойств найдите раздел "Настройки безопасности" 3) Включите переключатель "Только для чтения"`,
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
            description: `Сервис ${serviceName} содержит пароль в переменной ${key}. Пароли в переменных окружения видны всем процессам и могут быть скомпрометированы.`,
            recommendation: `В схеме AEZA: 1) Выберите блок "${serviceName}" 2) В панели свойств найдите раздел "Переменные окружения" 3) Удалите переменную "${key}" или замените на безопасное значение. Рекомендуется использовать Docker Secrets для хранения паролей.`,
            service: serviceName,
            affectedProperty: `environment: ["${envVar}"]`
          });
        }

if (value && value.length < 8) {
          issues.push({
            id: `weak-password-${serviceName}-${key}`,
            type: 'warning',
            title: 'Слабый пароль',
            description: `Сервис ${serviceName} использует короткий пароль в переменной ${key}. Слабые пароли легко взламываются.`,
            recommendation: `В схеме AEZA: 1) Выберите блок "${serviceName}" 2) В панели свойств найдите раздел "Переменные окружения" 3) Найдите переменную "${key}" и замените значение на более сложный пароль (минимум 8 символов)`,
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
            description: `Сервис ${serviceName} монтирует системную директорию ${volume}. Это дает контейнеру доступ к критически важным системным файлам.`,
            recommendation: `В схеме AEZA: 1) Выберите блок "${serviceName}" 2) В панели свойств найдите раздел "Томы" 3) Удалите строку "${volume}" или замените на безопасный путь`,
            service: serviceName,
            affectedProperty: `volumes: ["${volume}"]`
          });
        }

if (volume.includes(':rw') || !volume.includes(':ro')) {
          issues.push({
            id: `writable-volume-${serviceName}-${volume}`,
            type: 'warning',
            title: 'Том с правами записи',
            description: `Сервис ${serviceName} монтирует том ${volume} с правами записи. Это может создать дополнительные риски безопасности.`,
            recommendation: `В схеме AEZA: 1) Выберите блок "${serviceName}" 2) В панели свойств найдите раздел "Томы" 3) Найдите строку "${volume}" и добавьте ":ro" в конец для монтирования только для чтения`,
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
          description: `Сервис ${serviceName} использует host сеть. Это убирает сетевую изоляцию контейнера.`,
          recommendation: `В схеме AEZA: 1) Выберите блок "${serviceName}" 2) В панели свойств найдите раздел "Настройки безопасности" 3) В поле "Режим сети" выберите "Bridge (по умолчанию)" вместо "Host"`,
          service: serviceName,
          affectedProperty: 'network_mode: "host"'
        });
      }
    });
  }

  return issues;
}

export default PreExportSecurityCheck;
