'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle, CheckCircle, X, AlertCircle } from 'lucide-react';
import { ValidationResult, suggestAutoFixes, AutoFix } from '@/lib/schemaValidator';

interface ValidationModalProps {
  validationResult: ValidationResult;
  blocks?: any[];
  connections?: any[];
  onClose: () => void;
  onSaveAnyway?: () => void;
  onApplyFix?: (fix: AutoFix) => void;
}

const ValidationModal: React.FC<ValidationModalProps> = ({
  validationResult,
  blocks = [],
  connections = [],
  onClose,
  onSaveAnyway,
  onApplyFix
}) => {
  const { errors, warnings, isValid } = validationResult;
  const autoFixes = suggestAutoFixes(blocks, connections);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                {isValid ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                )}
                {isValid ? 'Схема валидна' : 'Найдены ошибки в схеме'}
              </CardTitle>
              <CardDescription>
                {isValid
                  ? 'Схема готова к сохранению'
                  : 'Исправьте ошибки перед сохранением'
                }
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
        <CardContent className="flex-1 overflow-auto space-y-4">
          {}
          {errors.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-red-600 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Ошибки ({errors.length})
              </h3>
              <div className="space-y-2">
                {errors.map((error, index) => (
                  <div key={index} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-800 font-medium">{error.message}</p>
                    {error.blockId && (
                      <p className="text-red-600 text-sm">Блок ID: {error.blockId}</p>
                    )}
                    {error.connectionId && (
                      <p className="text-red-600 text-sm">Соединение ID: {error.connectionId}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {}
          {warnings.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-yellow-600 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Предупреждения ({warnings.length})
              </h3>
              <div className="space-y-2">
                {warnings.map((warning, index) => (
                  <div key={index} className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-yellow-800 font-medium">{warning.message}</p>
                    {warning.blockId && (
                      <p className="text-yellow-600 text-sm">Блок ID: {warning.blockId}</p>
                    )}
                    {warning.connectionId && (
                      <p className="text-yellow-600 text-sm">Соединение ID: {warning.connectionId}</p>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-blue-800 text-sm">
                  <strong>Совет:</strong> Предупреждения не блокируют сохранение, но рекомендуется их исправить для лучшей архитектуры системы.
                </p>
              </div>
            </div>
          )}

          {}
          {autoFixes.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-blue-600 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Предложения по улучшению ({autoFixes.length})
              </h3>
              <div className="space-y-2">
                {autoFixes.map((fix, index) => (
                  <div key={index} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-blue-800 font-medium">{fix.description}</p>
                    {onApplyFix && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-2"
                        onClick={() => onApplyFix(fix)}
                      >
                        Применить исправление
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {}
          {isValid && errors.length === 0 && warnings.length === 0 && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <p className="text-green-800 font-medium">
                  Схема полностью валидна и готова к сохранению!
                </p>
              </div>
            </div>
          )}
        </CardContent>

        {}
        <div className="p-4 border-t flex gap-2">
          <Button onClick={onClose} variant="outline" className="flex-1">
            Закрыть
          </Button>
          {!isValid && onSaveAnyway && (
            <Button onClick={onSaveAnyway} variant="destructive" className="flex-1">
              Сохранить несмотря на ошибки
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ValidationModal;
