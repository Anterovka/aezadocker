'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Shield,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  Info,
  Lock,
  Eye,
  Network,
  Database,
  User
} from 'lucide-react';

interface SecurityTip {
  id: string;
  category: 'ports' | 'networks' | 'privileges' | 'secrets' | 'volumes';
  title: string;
  description: string;
  example: string;
  severity: 'high' | 'medium' | 'low';
  icon: React.ReactNode;
}

const securityTips: SecurityTip[] = [
  {
    id: 'port-binding',
    category: 'ports',
    title: 'Ограничьте проброс портов',
    description: 'Не пробрасывайте порты на все интерфейсы (0.0.0.0). Используйте конкретные IP-адреса.',
    example: '# Плохо\nports:\n  - "0.0.0.0:80:80"\n\n# Хорошо\nports:\n  - "127.0.0.1:80:80"',
    severity: 'high',
    icon: <Network className="h-4 w-4" />
  },
  {
    id: 'db-port-exposure',
    category: 'ports',
    title: 'Не пробрасывайте порты БД',
    description: 'Никогда не пробрасывайте порты баз данных наружу. Используйте внутренние сети Docker.',
    example: '# Плохо\nports:\n  - "5432:5432"\n\n# Хорошо\n# Удалите проброс порта БД',
    severity: 'high',
    icon: <Database className="h-4 w-4" />
  },
  {
    id: 'privileged-mode',
    category: 'privileges',
    title: 'Избегайте privileged режима',
    description: 'Не используйте privileged: true. Это дает контейнеру полный доступ к хосту.',
    example: '# Плохо\nprivileged: true\n\n# Хорошо\ncap_add:\n  - SYS_ADMIN',
    severity: 'high',
    icon: <Lock className="h-4 w-4" />
  },
  {
    id: 'non-root-user',
    category: 'privileges',
    title: 'Используйте непривилегированного пользователя',
    description: 'Запускайте контейнеры от имени непривилегированного пользователя.',
    example: '# Плохо\nuser: "root"\n\n# Хорошо\nuser: "1000:1000"',
    severity: 'medium',
    icon: <User className="h-4 w-4" />
  },
  {
    id: 'secrets-management',
    category: 'secrets',
    title: 'Не храните секреты в переменных окружения',
    description: 'Используйте Docker secrets или внешние системы управления секретами.',
    example: '# Плохо\nenvironment:\n  - POSTGRES_PASSWORD=secret123\n\n# Хорошо\nsecrets:\n  - db_password',
    severity: 'high',
    icon: <Shield className="h-4 w-4" />
  },
  {
    id: 'read-only-filesystem',
    category: 'volumes',
    title: 'Используйте read-only файловую систему',
    description: 'Устанавливайте read_only: true для контейнеров, которым не нужна запись.',
    example: '# Хорошо\nread_only: true\ntmpfs:\n  - /tmp',
    severity: 'medium',
    icon: <Lock className="h-4 w-4" />
  },
  {
    id: 'host-network',
    category: 'networks',
    title: 'Избегайте host сети',
    description: 'Не используйте network_mode: host. Создавайте отдельные Docker сети.',
    example: '# Плохо\nnetwork_mode: "host"\n\n# Хорошо\nnetworks:\n  - app-network',
    severity: 'high',
    icon: <Network className="h-4 w-4" />
  },
  {
    id: 'volume-security',
    category: 'volumes',
    title: 'Ограничьте права доступа к томам',
    description: 'Используйте :ro для томов, которым не нужна запись.',
    example: '# Плохо\nvolumes:\n  - ./data:/app/data\n\n# Хорошо\nvolumes:\n  - ./data:/app/data:ro',
    severity: 'medium',
    icon: <Lock className="h-4 w-4" />
  }
];

const SecurityTipsPanel: React.FC = () => {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [selectedTip, setSelectedTip] = useState<SecurityTip | null>(null);

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const getSeverityColor = (severity: SecurityTip['severity']) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
    }
  };

  const getSeverityIcon = (severity: SecurityTip['severity']) => {
    switch (severity) {
      case 'high':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'medium':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'low':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
  };

  const getCategoryIcon = (category: SecurityTip['category']) => {
    switch (category) {
      case 'ports':
        return <Network className="h-4 w-4" />;
      case 'networks':
        return <Network className="h-4 w-4" />;
      case 'privileges':
        return <Lock className="h-4 w-4" />;
      case 'secrets':
        return <Shield className="h-4 w-4" />;
      case 'volumes':
        return <Database className="h-4 w-4" />;
    }
  };

  const getCategoryName = (category: SecurityTip['category']) => {
    switch (category) {
      case 'ports':
        return 'Проброс портов';
      case 'networks':
        return 'Сети';
      case 'privileges':
        return 'Права доступа';
      case 'secrets':
        return 'Секреты';
      case 'volumes':
        return 'Томы';
    }
  };

  const categories = Array.from(new Set(securityTips.map(tip => tip.category)));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Подсказки по безопасности Docker
          </CardTitle>
          <CardDescription>
            Рекомендации и лучшие практики для безопасной конфигурации контейнеров
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {categories.map(category => {
              const categoryTips = securityTips.filter(tip => tip.category === category);
              const isExpanded = expandedCategories.has(category);

              return (
                <Collapsible key={category} open={isExpanded} onOpenChange={() => toggleCategory(category)}>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" className="w-full justify-between p-4 h-auto">
                      <div className="flex items-center gap-3">
                        {getCategoryIcon(category)}
                        <div className="text-left">
                          <div className="font-medium">{getCategoryName(category)}</div>
                          <div className="text-sm text-gray-500">
                            {categoryTips.length} подсказок
                          </div>
                        </div>
                      </div>
                      {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </Button>
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <div className="space-y-3 pl-7">
                      {categoryTips.map(tip => (
                        <div
                          key={tip.id}
                          className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                          onClick={() => setSelectedTip(tip)}
                        >
                          <div className="flex items-start gap-3">
                            {tip.icon}
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-sm">{tip.title}</h4>
                                <Badge className={getSeverityColor(tip.severity)}>
                                  {tip.severity}
                                </Badge>
                              </div>
                              <p className="text-xs text-gray-600">{tip.description}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {selectedTip && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {selectedTip.icon}
              {selectedTip.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                {getSeverityIcon(selectedTip.severity)}
                <Badge className={getSeverityColor(selectedTip.severity)}>
                  {selectedTip.severity === 'high' ? 'Высокий' :
                   selectedTip.severity === 'medium' ? 'Средний' : 'Низкий'} приоритет
                </Badge>
              </div>

              <div>
                <h4 className="font-medium mb-2">Описание:</h4>
                <p className="text-gray-600">{selectedTip.description}</p>
              </div>

              <div>
                <h4 className="font-medium mb-2">Пример:</h4>
                <pre className="bg-gray-100 p-3 rounded text-sm overflow-x-auto">
                  <code>{selectedTip.example}</code>
                </pre>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button variant="outline" onClick={() => setSelectedTip(null)}>
                Закрыть
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SecurityTipsPanel;
