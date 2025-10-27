'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Plus, Trash2, Search } from 'lucide-react';
import { Block } from '@/app/page';
import ImageSearchModal from './ImageSearchModal';
import DockerImageInfo from './DockerImageInfo';
import { useLanguage } from '@/contexts/LanguageContext';

interface BlockProperties {

  cpu?: number;
  memory?: number;
  storage?: number;
  os?: string;
  ip?: string;

image?: string;
  ports?: number[];
  environment?: Record<string, string>;
  volumes?: string[];

privileged?: boolean;
  readOnly?: boolean;
  user?: string;
  networkMode?: string;
  encrypted?: boolean;
  isolated?: boolean;
  backup?: boolean;
  logging?: boolean;
  dropByDefault?: boolean;
  stateful?: boolean;
  logLevel?: string;
  sslTermination?: boolean;
  healthCheck?: boolean;
  stickySessions?: boolean;
  timeout?: number;
  maxConnections?: number;

subnet?: string;
  gateway?: string;
  driver?: string;

engine?: string;
  version?: string;

algorithm?: string;

rules?: string[];
}

interface BlockPropertiesPanelProps {
  block: Block | null;
  onClose: () => void;
  onUpdate: (block: Block) => void;
}

const BlockPropertiesPanel: React.FC<BlockPropertiesPanelProps> = ({ block, onClose, onUpdate }) => {
  const { t } = useLanguage();
  const [showImageSearch, setShowImageSearch] = React.useState(false);

  if (!block) {
    return (
      <Card className="w-80">
        <CardHeader>
          <CardTitle>Свойства</CardTitle>
          <CardDescription>Выберите блок для редактирования</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Кликните на блок для просмотра свойств</p>
        </CardContent>
      </Card>
    );
  }

  const updateProperty = (key: string, value: any) => {
    const updatedBlock = {
      ...block,
      properties: {
        ...block.properties,
        [key]: value
      }
    };
    onUpdate(updatedBlock);
  };

  const renderPropertyEditor = () => {
    switch (block.type) {
      case 'container':
      case 'service':
      case 'server':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">{t.blockProperties.name}</Label>
              <Input
                id="name"
                value={block.text}
                onChange={(e) => onUpdate({ ...block, text: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="image">Образ Docker</Label>
              <div className="flex gap-2">
                <Input
                  id="image"
                  value={block.properties?.image || 'nginx:latest'}
                  onChange={(e) => updateProperty('image', e.target.value)}
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowImageSearch(true)}
                  title="Поиск образов в Docker Hub"
                >
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {}
            {block.properties?.image && (
              <DockerImageInfo
                imageName={block.properties.image}
                onImageChange={(newImageName) => updateProperty('image', newImageName)}
                className="mt-4"
              />
            )}
            <div>
              <Label htmlFor="ports">Порты (через запятую)</Label>
              <Input
                id="ports"
                value={block.properties?.ports?.join(',') || '80'}
                onChange={(e) => updateProperty('ports', e.target.value.split(',').map(p => parseInt(p.trim())).filter(p => !isNaN(p)))}
                placeholder="80,443"
              />
            </div>
            <div>
              <Label htmlFor="ip">{t.blockProperties.ipAddress}</Label>
              <Input
                id="ip"
                value={block.properties?.ip || ''}
                onChange={(e) => updateProperty('ip', e.target.value)}
                placeholder="172.17.0.2"
              />
            </div>

            {}
            <div>
              <Label>Переменные окружения</Label>
              <div className="space-y-2">
                {Object.entries(block.properties?.environment || {}).map(([key, value], index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      placeholder="Ключ"
                      value={key}
                      onChange={(e) => {
                        const newEnv = { ...block.properties?.environment };
                        delete newEnv[key];
                        newEnv[e.target.value] = value;
                        updateProperty('environment', newEnv);
                      }}
                    />
                    <Input
                      placeholder="Значение"
                      value={value}
                      onChange={(e) => {
                        const newEnv = { ...block.properties?.environment };
                        newEnv[key] = e.target.value;
                        updateProperty('environment', newEnv);
                      }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newEnv = { ...block.properties?.environment };
                        delete newEnv[key];
                        updateProperty('environment', newEnv);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newEnv = { ...block.properties?.environment };
                    newEnv[''] = '';
                    updateProperty('environment', newEnv);
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Добавить переменную
                </Button>
              </div>
            </div>

            {}
            <div>
              <Label>Томы</Label>
              <div className="space-y-2">
                {(block.properties?.volumes || []).map((volume, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      placeholder="/host/path:/container/path"
                      value={volume}
                      onChange={(e) => {
                        const newVolumes = [...(block.properties?.volumes || [])];
                        newVolumes[index] = e.target.value;
                        updateProperty('volumes', newVolumes);
                      }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newVolumes = (block.properties?.volumes || []).filter((_, i) => i !== index);
                        updateProperty('volumes', newVolumes);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newVolumes = [...(block.properties?.volumes || []), ''];
                    updateProperty('volumes', newVolumes);
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Добавить том
                </Button>
              </div>
            </div>

            {}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Настройки безопасности</Label>

              <div className="flex items-center justify-between">
                <Label htmlFor="privileged" className="text-sm">Привилегированный режим</Label>
                <Switch
                  id="privileged"
                  checked={!!block.properties?.image}
                  onCheckedChange={(checked) => updateProperty('privileged', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="readOnly" className="text-sm">Только для чтения</Label>
                <Switch
                  id="readOnly"
                  checked={!!block.properties?.ports}
                  onCheckedChange={(checked) => updateProperty('readOnly', checked)}
                />
              </div>

              <div>
                <Label htmlFor="user">Пользователь</Label>
                <Input
                  id="user"
                  value={block.properties?.image || ''}
                  onChange={(e) => updateProperty('user', e.target.value)}
                  placeholder="1000:1000 или username"
                />
              </div>

              <div>
                <Label htmlFor="networkMode">Режим сети</Label>
                <Select
                  value={block.properties?.networkMode || 'bridge'}
                  onValueChange={(value) => updateProperty('networkMode', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите режим сети" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bridge">Bridge (по умолчанию)</SelectItem>
                    <SelectItem value="host">Host</SelectItem>
                    <SelectItem value="none">None</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="encrypted" className="text-sm">Шифрование</Label>
                <Switch
                  id="encrypted"
                  checked={!!block.properties?.ports}
                  onCheckedChange={(checked) => updateProperty('encrypted', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="isolated" className="text-sm">Изоляция</Label>
                <Switch
                  id="isolated"
                  checked={!!block.properties?.image}
                  onCheckedChange={(checked) => updateProperty('isolated', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="backup" className="text-sm">Резервное копирование</Label>
                <Switch
                  id="backup"
                  checked={!!block.properties?.ports}
                  onCheckedChange={(checked) => updateProperty('backup', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="logging" className="text-sm">Логирование</Label>
                <Switch
                  id="logging"
                  checked={!!block.properties?.image}
                  onCheckedChange={(checked) => updateProperty('logging', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="dropByDefault" className="text-sm">Блокировать по умолчанию</Label>
                <Switch
                  id="dropByDefault"
                  checked={!!block.properties?.ports}
                  onCheckedChange={(checked) => updateProperty('dropByDefault', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="stateful" className="text-sm">Состояние</Label>
                <Switch
                  id="stateful"
                  checked={!!block.properties?.image}
                  onCheckedChange={(checked) => updateProperty('stateful', checked)}
                />
              </div>

              <div>
                <Label htmlFor="logLevel">Уровень логирования</Label>
                <Select
                  value="info"
                  onValueChange={(value) => updateProperty('logLevel', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите уровень логирования" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="debug">Debug</SelectItem>
                    <SelectItem value="info">Info</SelectItem>
                    <SelectItem value="warn">Warning</SelectItem>
                    <SelectItem value="error">Error</SelectItem>
                    <SelectItem value="fatal">Fatal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="sslTermination" className="text-sm">SSL терминация</Label>
                <Switch
                  id="sslTermination"
                  checked={false}
                  onCheckedChange={(checked) => updateProperty('sslTermination', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="healthCheck" className="text-sm">Проверка здоровья</Label>
                <Switch
                  id="healthCheck"
                  checked={false}
                  onCheckedChange={(checked) => updateProperty('healthCheck', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="stickySessions" className="text-sm">Sticky сессии</Label>
                <Switch
                  id="stickySessions"
                  checked={false}
                  onCheckedChange={(checked) => updateProperty('stickySessions', checked)}
                />
              </div>

              <div>
                <Label htmlFor="timeout">Таймаут (секунды)</Label>
                <Input
                  id="timeout"
                  type="number"
                  value="30"
                  onChange={(e) => updateProperty('timeout', parseInt(e.target.value))}
                  placeholder="30"
                />
              </div>

              <div>
                <Label htmlFor="maxConnections">{t.blockProperties.maxConnections}</Label>
                <Input
                  id="maxConnections"
                  type="number"
                  value="100"
                  onChange={(e) => updateProperty('maxConnections', parseInt(e.target.value))}
                  placeholder="100"
                />
              </div>
            </div>
          </div>
        );

      case 'network':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">{t.blockProperties.name}</Label>
              <Input
                id="name"
                value={block.text}
                onChange={(e) => onUpdate({ ...block, text: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="subnet">Подсеть</Label>
              <Input
                id="subnet"
                value={block.properties?.subnet || '192.168.1.0/24'}
                onChange={(e) => updateProperty('subnet', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="gateway">Шлюз</Label>
              <Input
                id="gateway"
                value={block.properties?.gateway || '192.168.1.1'}
                onChange={(e) => updateProperty('gateway', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="driver">Драйвер</Label>
              <Input
                id="driver"
                value={block.properties?.driver || 'bridge'}
                onChange={(e) => updateProperty('driver', e.target.value)}
              />
            </div>

            {}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Настройки безопасности сети</Label>

              <div className="flex items-center justify-between">
                <Label htmlFor="networkIsolated" className="text-sm">Изолированная сеть</Label>
                <Switch
                  id="networkIsolated"
                  checked={false}
                  onCheckedChange={(checked) => updateProperty('isolated', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="networkEncrypted" className="text-sm">Шифрование трафика</Label>
                <Switch
                  id="networkEncrypted"
                  checked={false}
                  onCheckedChange={(checked) => updateProperty('encrypted', checked)}
                />
              </div>

              <div>
                <Label htmlFor="networkMode">Режим сети</Label>
                <Select
                  value={block.properties?.networkMode || 'bridge'}
                  onValueChange={(value) => updateProperty('networkMode', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите режим сети" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bridge">Bridge (по умолчанию)</SelectItem>
                    <SelectItem value="host">Host</SelectItem>
                    <SelectItem value="overlay">Overlay</SelectItem>
                    <SelectItem value="macvlan">Macvlan</SelectItem>
                    <SelectItem value="none">None</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 'database':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">{t.blockProperties.name}</Label>
              <Input
                id="name"
                value={block.text}
                onChange={(e) => onUpdate({ ...block, text: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="engine">СУБД</Label>
              <Input
                id="engine"
                value={block.properties?.engine || 'PostgreSQL'}
                onChange={(e) => updateProperty('engine', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="version">Версия</Label>
              <Input
                id="version"
                value={block.properties?.version || '13'}
                onChange={(e) => updateProperty('version', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="storage">Хранилище (GB)</Label>
              <Input
                id="storage"
                type="number"
                value={block.properties?.storage || 50}
                onChange={(e) => updateProperty('storage', parseInt(e.target.value))}
              />
            </div>
            <div>
              <Label htmlFor="ip">{t.blockProperties.ipAddress}</Label>
              <Input
                id="ip"
                value={block.properties?.ip || ''}
                onChange={(e) => updateProperty('ip', e.target.value)}
                placeholder="172.17.0.3"
              />
            </div>

            {}
            <div>
              <Label>Переменные окружения</Label>
              <div className="space-y-2">
                {Object.entries(block.properties?.environment || {}).map(([key, value], index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      placeholder="Ключ"
                      value={key}
                      onChange={(e) => {
                        const newEnv = { ...block.properties?.environment };
                        delete newEnv[key];
                        newEnv[e.target.value] = value;
                        updateProperty('environment', newEnv);
                      }}
                    />
                    <Input
                      placeholder="Значение"
                      value={value}
                      onChange={(e) => {
                        const newEnv = { ...block.properties?.environment };
                        newEnv[key] = e.target.value;
                        updateProperty('environment', newEnv);
                      }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newEnv = { ...block.properties?.environment };
                        delete newEnv[key];
                        updateProperty('environment', newEnv);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newEnv = { ...block.properties?.environment };
                    newEnv[''] = '';
                    updateProperty('environment', newEnv);
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Добавить переменную
                </Button>
              </div>
            </div>

            {}
            <div>
              <Label>Томы</Label>
              <div className="space-y-2">
                {(block.properties?.volumes || []).map((volume, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      placeholder="/host/path:/container/path"
                      value={volume}
                      onChange={(e) => {
                        const newVolumes = [...(block.properties?.volumes || [])];
                        newVolumes[index] = e.target.value;
                        updateProperty('volumes', newVolumes);
                      }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newVolumes = (block.properties?.volumes || []).filter((_, i) => i !== index);
                        updateProperty('volumes', newVolumes);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newVolumes = [...(block.properties?.volumes || []), ''];
                    updateProperty('volumes', newVolumes);
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Добавить том
                </Button>
              </div>
            </div>

            {}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Настройки безопасности БД</Label>

              <div className="flex items-center justify-between">
                <Label htmlFor="dbReadOnly" className="text-sm">Только для чтения</Label>
                <Switch
                  id="dbReadOnly"
                  checked={false}
                  onCheckedChange={(checked) => updateProperty('readOnly', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="dbEncrypted" className="text-sm">Шифрование данных</Label>
                <Switch
                  id="dbEncrypted"
                  checked={false}
                  onCheckedChange={(checked) => updateProperty('encrypted', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="dbBackup" className="text-sm">Автоматическое резервное копирование</Label>
                <Switch
                  id="dbBackup"
                  checked={false}
                  onCheckedChange={(checked) => updateProperty('backup', checked)}
                />
              </div>

              <div>
                <Label htmlFor="dbUser">Пользователь БД</Label>
                <Input
                  id="dbUser"
                  value={block.properties?.user || ''}
                  onChange={(e) => updateProperty('user', e.target.value)}
                  placeholder="postgres или root"
                />
              </div>
            </div>
          </div>
        );

      case 'firewall':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">{t.blockProperties.name}</Label>
              <Input
                id="name"
                value={block.text}
                onChange={(e) => onUpdate({ ...block, text: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="ip">{t.blockProperties.ipAddress}</Label>
              <Input
                id="ip"
                value={block.properties?.ip || ''}
                onChange={(e) => updateProperty('ip', e.target.value)}
                placeholder="192.168.1.254"
              />
            </div>

            {}
            <div>
              <Label>Правила файрвола</Label>
              <div className="space-y-2">
                {(block.properties?.rules || []).map((rule, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      placeholder="ALLOW 80/tcp FROM 192.168.1.0/24"
                      value={rule}
                      onChange={(e) => {
                        const newRules = [...(block.properties?.rules || [])];
                        newRules[index] = e.target.value;
                        updateProperty('rules', newRules);
                      }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newRules = (block.properties?.rules || []).filter((_, i) => i !== index);
                        updateProperty('rules', newRules);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newRules = [...(block.properties?.rules || []), ''];
                    updateProperty('rules', newRules);
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Добавить правило
                </Button>
              </div>
            </div>

            {}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Настройки безопасности файрвола</Label>

              <div className="flex items-center justify-between">
                <Label htmlFor="fwLogging" className="text-sm">Логирование трафика</Label>
                <Switch
                  id="fwLogging"
                  checked={block.properties?.logging || false}
                  onCheckedChange={(checked) => updateProperty('logging', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="fwDropped" className="text-sm">Блокировать по умолчанию</Label>
                <Switch
                  id="fwDropped"
                  checked={block.properties?.dropByDefault || false}
                  onCheckedChange={(checked) => updateProperty('dropByDefault', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="fwStateful" className="text-sm">Stateful инспекция</Label>
                <Switch
                  id="fwStateful"
                  checked={block.properties?.stateful || false}
                  onCheckedChange={(checked) => updateProperty('stateful', checked)}
                />
              </div>

              <div>
                <Label htmlFor="fwLogLevel">Уровень логирования</Label>
                <Select
                  value={block.properties?.logLevel || 'info'}
                  onValueChange={(value) => updateProperty('logLevel', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите уровень логирования" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="debug">Debug</SelectItem>
                    <SelectItem value="info">Info</SelectItem>
                    <SelectItem value="warn">Warning</SelectItem>
                    <SelectItem value="error">Error</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 'load-balancer':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">{t.blockProperties.name}</Label>
              <Input
                id="name"
                value={block.text}
                onChange={(e) => onUpdate({ ...block, text: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="algorithm">Алгоритм</Label>
              <Input
                id="algorithm"
                value={block.properties?.algorithm || 'round-robin'}
                onChange={(e) => updateProperty('algorithm', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="ip">{t.blockProperties.ipAddress}</Label>
              <Input
                id="ip"
                value={block.properties?.ip || ''}
                onChange={(e) => updateProperty('ip', e.target.value)}
                placeholder="192.168.1.100"
              />
            </div>

            {}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Настройки безопасности балансировщика</Label>

              <div className="flex items-center justify-between">
                <Label htmlFor="lbSsl" className="text-sm">SSL/TLS терминация</Label>
                <Switch
                  id="lbSsl"
                  checked={false}
                  onCheckedChange={(checked) => updateProperty('sslTermination', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="lbHealthCheck" className="text-sm">Проверка здоровья</Label>
                <Switch
                  id="lbHealthCheck"
                  checked={false}
                  onCheckedChange={(checked) => updateProperty('healthCheck', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="lbSticky" className="text-sm">Sticky sessions</Label>
                <Switch
                  id="lbSticky"
                  checked={false}
                  onCheckedChange={(checked) => updateProperty('stickySessions', checked)}
                />
              </div>

              <div>
                <Label htmlFor="lbTimeout">Таймаут соединения (сек)</Label>
                <Input
                  id="lbTimeout"
                  type="number"
                  value="30"
                  onChange={(e) => updateProperty('timeout', parseInt(e.target.value))}
                  placeholder="30"
                />
              </div>

              <div>
                <Label htmlFor="lbMaxConnections">{t.blockProperties.maxConnections}</Label>
                <Input
                  id="lbMaxConnections"
                  type="number"
                  value="1000"
                  onChange={(e) => updateProperty('maxConnections', parseInt(e.target.value))}
                  placeholder="1000"
                />
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">{t.blockProperties.name}</Label>
              <Input
                id="name"
                value={block.text}
                onChange={(e) => onUpdate({ ...block, text: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="ip">{t.blockProperties.ipAddress}</Label>
              <Input
                id="ip"
                value={block.properties?.ip || ''}
                onChange={(e) => updateProperty('ip', e.target.value)}
                placeholder="192.168.1.10"
              />
            </div>

            {}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Базовые настройки безопасности</Label>

              <div className="flex items-center justify-between">
                <Label htmlFor="defaultReadOnly" className="text-sm">Только для чтения</Label>
                <Switch
                  id="defaultReadOnly"
                  checked={false}
                  onCheckedChange={(checked) => updateProperty('readOnly', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="defaultEncrypted" className="text-sm">Шифрование</Label>
                <Switch
                  id="defaultEncrypted"
                  checked={false}
                  onCheckedChange={(checked) => updateProperty('encrypted', checked)}
                />
              </div>

              <div>
                <Label htmlFor="defaultUser">Пользователь</Label>
                <Input
                  id="defaultUser"
                  value={block.properties?.user || ''}
                  onChange={(e) => updateProperty('user', e.target.value)}
                  placeholder="root или username"
                />
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <>
      <Card className="w-80 overflow-y-auto sticky top-4 max-h-[calc(100vh-4rem)]">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Свойства</CardTitle>
              <CardDescription>Тип: {block.type}</CardDescription>
            </div>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-muted"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </CardHeader>
        <CardContent>
          {renderPropertyEditor()}
        </CardContent>
      </Card>

      <ImageSearchModal
        isOpen={showImageSearch}
        onClose={() => setShowImageSearch(false)}
        onSelectImage={(imageName, tag) => {
          const fullImageName = tag ? `${imageName}:${tag}` : imageName;
          updateProperty('image', fullImageName);
          setShowImageSearch(false);
        }}
        currentImage={block.properties?.image}
      />
    </>
  );
};

export default BlockPropertiesPanel;
