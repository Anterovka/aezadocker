'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle, AlertTriangle, Shield, Eye } from 'lucide-react';
import { DockerComposeFile } from '@/lib/dockerComposeUtils';

interface QuickSecurityScanProps {
  dockerCompose: DockerComposeFile;
  onIssueFound?: (issueCount: number) => void;
}

interface QuickIssue {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  message: string;
  service?: string;
}

const QuickSecurityScan: React.FC<QuickSecurityScanProps> = ({
  dockerCompose,
  onIssueFound
}) => {
  const [issues, setIssues] = useState<QuickIssue[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  const quickScan = () => {
    setIsScanning(true);
    const foundIssues: QuickIssue[] = [];

    if (!dockerCompose.services) {
      setIsScanning(false);
      return;
    }

Object.entries(dockerCompose.services).forEach(([serviceName, service]) => {

      if (service.ports) {
        service.ports.forEach(portMapping => {
          const [hostPort] = portMapping.split(':');
          if (hostPort === '0.0.0.0' || hostPort === '*') {
            foundIssues.push({
              id: `quick-port-${serviceName}`,
              severity: 'critical',
              message: `Проброс портов на все интерфейсы`,
              service: serviceName
            });
          }
        });
      }

if (service.privileged === true) {
        foundIssues.push({
          id: `quick-privileged-${serviceName}`,
          severity: 'critical',
          message: `Привилегированный режим включен`,
          service: serviceName
        });
      }

if (service.network_mode === 'host') {
        foundIssues.push({
          id: `quick-host-network-${serviceName}`,
          severity: 'critical',
          message: `Использование host сети`,
          service: serviceName
        });
      }

if (service.ports) {
        const dbPorts = ['3306', '5432', '6379', '27017', '1433'];
        service.ports.forEach(portMapping => {
          const [, containerPort] = portMapping.split(':');
          if (dbPorts.includes(containerPort)) {
            foundIssues.push({
              id: `quick-db-port-${serviceName}`,
              severity: 'critical',
              message: `Проброс порта базы данных`,
              service: serviceName
            });
          }
        });
      }

if (service.environment) {
        const envVars = Array.isArray(service.environment)
          ? service.environment
          : Object.entries(service.environment).map(([key, value]) => `${key}=${value}`);

        envVars.forEach(envVar => {
          const [key, value] = envVar.split('=');
          const passwordKeys = ['password', 'passwd', 'pwd', 'secret', 'key', 'token'];
          if (passwordKeys.some(pwdKey => key.toLowerCase().includes(pwdKey)) && value) {
            foundIssues.push({
              id: `quick-password-${serviceName}-${key}`,
              severity: 'critical',
              message: `Пароль в переменных окружения`,
              service: serviceName
            });
          }
        });
      }
    });

    setIssues(foundIssues);
    onIssueFound?.(foundIssues.length);
    setIsScanning(false);
  };

  useEffect(() => {

    const timeoutId = setTimeout(quickScan, 500);
    return () => clearTimeout(timeoutId);
  }, [dockerCompose]);

  const getSeverityIcon = (severity: QuickIssue['severity']) => {
    switch (severity) {
      case 'critical':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'info':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
    }
  };

  const getSeverityBadgeColor = (severity: QuickIssue['severity']) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'info':
        return 'bg-blue-100 text-blue-800';
    }
  };

  const criticalIssues = issues.filter(issue => issue.severity === 'critical').length;
  const warningIssues = issues.filter(issue => issue.severity === 'warning').length;
  const infoIssues = issues.filter(issue => issue.severity === 'info').length;

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Быстрая проверка безопасности
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={quickScan}
            disabled={isScanning}
          >
            <Eye className="h-3 w-3" />
          </Button>
        </CardTitle>
        <CardDescription className="text-xs">
          Автоматическое сканирование критических уязвимостей
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        {isScanning ? (
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-gray-500"></div>
            Сканирование...
          </div>
        ) : issues.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-green-600">
            <CheckCircle className="h-4 w-4" />
            Критических проблем не найдено
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex gap-2 text-xs">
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

            <div className="space-y-1 max-h-32 overflow-y-auto">
              {issues.slice(0, 5).map((issue) => (
                <div key={issue.id} className="flex items-center gap-2 text-xs">
                  {getSeverityIcon(issue.severity)}
                  <span className="flex-1 truncate">{issue.message}</span>
                  {issue.service && (
                    <Badge variant="outline" className="text-xs px-1 py-0">
                      {issue.service}
                    </Badge>
                  )}
                </div>
              ))}
              {issues.length > 5 && (
                <div className="text-xs text-gray-500 text-center">
                  и еще {issues.length - 5} проблем...
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default QuickSecurityScan;
