'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, AlertCircle, CheckCircle, Eye } from 'lucide-react';
import SecurityAuditModal from './SecurityAuditModal';
import { DockerComposeFile } from '@/lib/dockerComposeUtils';

interface SecurityQuickAccessProps {
  dockerCompose?: DockerComposeFile;
  className?: string;
}

const SecurityQuickAccess: React.FC<SecurityQuickAccessProps> = ({
  dockerCompose,
  className = ""
}) => {
  const [hasScanned, setHasScanned] = useState(false);
  const [criticalIssues, setCriticalIssues] = useState(0);
  const [warningIssues, setWarningIssues] = useState(0);

  const handleAuditComplete = (result: any) => {
    setHasScanned(true);
    setCriticalIssues(result.criticalIssues);
    setWarningIssues(result.warningIssues);
  };

  const getStatusColor = () => {
    if (criticalIssues > 0) return 'text-red-600';
    if (warningIssues > 0) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getStatusIcon = () => {
    if (criticalIssues > 0) return <AlertCircle className="h-4 w-4 text-red-500" />;
    if (warningIssues > 0) return <AlertCircle className="h-4 w-4 text-yellow-500" />;
    return <CheckCircle className="h-4 w-4 text-green-500" />;
  };

  const getStatusText = () => {
    if (criticalIssues > 0) return `${criticalIssues} критических проблем`;
    if (warningIssues > 0) return `${warningIssues} предупреждений`;
    return 'Проблем не найдено';
  };

  if (!dockerCompose) {
    return (
      <Card className={className}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Shield className="h-4 w-4" />
            Проверка безопасности
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-center py-4">
            <Shield className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500">
              Создайте схему для проверки безопасности
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Shield className="h-4 w-4" />
          Проверка безопасности
        </CardTitle>
        <CardDescription className="text-xs">
          Быстрая проверка конфигурации на уязвимости
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          {hasScanned ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                {getStatusIcon()}
                <span className={`text-sm font-medium ${getStatusColor()}`}>
                  {getStatusText()}
                </span>
              </div>

              {(criticalIssues > 0 || warningIssues > 0) && (
                <div className="flex gap-1">
                  {criticalIssues > 0 && (
                    <Badge className="bg-red-100 text-red-800 text-xs">
                      {criticalIssues} критических
                    </Badge>
                  )}
                  {warningIssues > 0 && (
                    <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                      {warningIssues} предупреждений
                    </Badge>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-2">
              <Eye className="h-6 w-6 text-gray-400 mx-auto mb-2" />
              <p className="text-xs text-gray-500">
                Проверка не выполнена
              </p>
            </div>
          )}

          <SecurityAuditModal
            dockerCompose={dockerCompose}
            trigger={
              <Button variant="outline" size="sm" className="w-full">
                <Shield className="h-3 w-3 mr-2" />
                Проверить безопасность
              </Button>
            }
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default SecurityQuickAccess;
