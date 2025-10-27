'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Shield, AlertCircle } from 'lucide-react';
import SecurityAudit, { SecurityAuditResult } from './SecurityAudit';
import { DockerComposeFile } from '@/lib/dockerComposeUtils';

interface SecurityAuditModalProps {
  dockerCompose: DockerComposeFile;
  trigger?: React.ReactNode;
}

const SecurityAuditModal: React.FC<SecurityAuditModalProps> = ({
  dockerCompose,
  trigger
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [auditResult, setAuditResult] = useState<SecurityAuditResult | null>(null);

  const handleAuditComplete = (result: SecurityAuditResult) => {
    setAuditResult(result);
  };

  const defaultTrigger = (
    <Button variant="outline" className="w-full">
      <Shield className="h-4 w-4 mr-2" />
      Проверка безопасности
    </Button>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Интерактивная проверка безопасности
          </DialogTitle>
          <DialogDescription>
            Проверьте конфигурацию Docker Compose на предмет уязвимостей безопасности
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4">
          <SecurityAudit
            dockerCompose={dockerCompose}
            onAuditComplete={handleAuditComplete}
          />
        </div>

        {auditResult && auditResult.criticalIssues > 0 && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2 text-red-800">
              <AlertCircle className="h-4 w-4" />
              <span className="font-medium">
                Обнаружены критические проблемы безопасности!
              </span>
            </div>
            <p className="text-red-700 text-sm mt-1">
              Рекомендуется исправить критические проблемы перед развертыванием
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default SecurityAuditModal;
