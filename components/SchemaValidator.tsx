'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

interface Block {
  id: string;
  type: string;
  text: string;
  properties?: any;
}

interface Connection {
  id: string;
  sourceId: string;
  targetId: string;
}

interface ValidationIssue {
  type: 'error' | 'warning';
  message: string;
  blocks?: string[];
}

interface SchemaValidatorProps {
  blocks: Block[];
  connections: Connection[];
  onClose: () => void;
}

const SchemaValidator: React.FC<SchemaValidatorProps> = ({ blocks, connections, onClose }) => {
  const validateSchema = (): ValidationIssue[] => {
    const issues: ValidationIssue[] = [];

const networks = blocks.filter(b => b.type === 'network');
    const networkIds = new Set(networks.map(n => n.id));

const containers = blocks.filter(b => b.type === 'container' || b.type === 'service');

const containersByNetwork = new Map<string, string[]>();

    containers.forEach(container => {
      const connectedNetworks = connections
        .filter(conn => (conn.sourceId === container.id || conn.targetId === container.id))
        .map(conn => {
          const otherBlock = blocks.find(b => b.id === (conn.sourceId === container.id ? conn.targetId : conn.sourceId));
          return otherBlock?.type === 'network' ? otherBlock.id : null;
        })
        .filter(Boolean) as string[];

      if (connectedNetworks.length > 0) {
        connectedNetworks.forEach(netId => {
          if (!containersByNetwork.has(netId)) {
            containersByNetwork.set(netId, []);
          }
          containersByNetwork.get(netId)!.push(container.id);
        });
      }
    });

containers.forEach(container1 => {
      containers.forEach(container2 => {
        if (container1.id === container2.id) return;

const directConnection = connections.find(
          conn => (conn.sourceId === container1.id && conn.targetId === container2.id) ||
                  (conn.sourceId === container2.id && conn.targetId === container1.id)
        );

        if (directConnection) {

          const networks1 = connections
            .filter(conn => conn.sourceId === container1.id || conn.targetId === container1.id)
            .map(conn => {
              const otherBlock = blocks.find(b => b.id === (conn.sourceId === container1.id ? conn.targetId : conn.sourceId));
              return otherBlock?.type === 'network' ? otherBlock.id : null;
            })
            .filter(Boolean) as string[];

          const networks2 = connections
            .filter(conn => conn.sourceId === container2.id || conn.targetId === container2.id)
            .map(conn => {
              const otherBlock = blocks.find(b => b.id === (conn.sourceId === container2.id ? conn.targetId : conn.sourceId));
              return otherBlock?.type === 'network' ? otherBlock.id : null;
            })
            .filter(Boolean) as string[];

const commonNetwork = networks1.find(netId => networks2.includes(netId));

          if (!commonNetwork && networks1.length > 0 && networks2.length > 0) {
            issues.push({
              type: 'error',
              message: `Контейнеры "${container1.text}" и "${container2.text}" связаны напрямую, но находятся в разных сетях без общего network`,
              blocks: [container1.id, container2.id]
            });
          }
        }
      });
    });

containers.forEach(container => {
      const hasNetwork = connections.some(conn => {
        const otherBlock = blocks.find(b => b.id === (conn.sourceId === container.id ? conn.targetId : conn.sourceId));
        return otherBlock?.type === 'network';
      });

      if (!hasNetwork) {
        issues.push({
          type: 'warning',
          message: `Контейнер "${container.text}" не подключен ни к одной сети`,
          blocks: [container.id]
        });
      }
    });

networks.forEach(network => {
      const hasContainers = connections.some(conn => {
        const otherBlock = blocks.find(b => b.id === (conn.sourceId === network.id ? conn.targetId : conn.sourceId));
        return otherBlock && (otherBlock.type === 'container' || otherBlock.type === 'service');
      });

      if (!hasContainers) {
        issues.push({
          type: 'warning',
          message: `Сеть "${network.text}" не подключена ни к одному контейнеру`,
          blocks: [network.id]
        });
      }
    });

blocks.filter(b => b.type === 'database').forEach(db => {
      if (!db.properties?.storage) {
        issues.push({
          type: 'warning',
          message: `База данных "${db.text}" без указанного хранилища`,
          blocks: [db.id]
        });
      }
    });

containers.forEach(container => {
      if (!container.properties?.image) {
        issues.push({
          type: 'warning',
          message: `Контейнер "${container.text}" без указанного Docker образа`,
          blocks: [container.id]
        });
      }
    });

    return issues;
  };

  const issues = validateSchema();
  const errors = issues.filter(i => i.type === 'error');
  const warnings = issues.filter(i => i.type === 'warning');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                {errors.length > 0 ? (
                  <AlertCircle className="w-5 h-5 text-destructive" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                )}
                Валидация схемы
              </CardTitle>
              <CardDescription>
                Проверка корректности инфраструктуры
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
        <CardContent className="flex-1 overflow-auto">
          {issues.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <p className="text-lg font-medium text-green-600">Схема валидна!</p>
              <p className="text-sm text-muted-foreground mt-2">Все проверки пройдены успешно</p>
            </div>
          ) : (
            <div className="space-y-4">
              {errors.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-destructive mb-2 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Ошибки ({errors.length})
                  </h3>
                  <div className="space-y-2">
                    {errors.map((issue, index) => (
                      <div key={index} className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                        <p className="text-sm text-destructive">{issue.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {warnings.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-yellow-600 mb-2 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Предупреждения ({warnings.length})
                  </h3>
                  <div className="space-y-2">
                    {warnings.map((issue, index) => (
                      <div key={index} className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                        <p className="text-sm text-yellow-700">{issue.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SchemaValidator;
