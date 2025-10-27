'use client';

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { componentsApi, Component } from '@/lib/components';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import Preloader from '@/components/Preloader';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  Plus,
  Edit,
  Trash2,
  Download,
  Search,
  Filter,
  Component as ComponentIcon,
  Tag,
  Save,
  Play,
  Eye
} from 'lucide-react';

interface ComponentManagerProps {
  onLoadComponent?: (component: Component) => void;
}

export function ComponentManager({ onLoadComponent }: ComponentManagerProps) {
  const { t } = useLanguage();
  const { user, isAuth } = useAuth();

  const [components, setComponents] = useState<Component[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingComponent, setEditingComponent] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

const [componentName, setComponentName] = useState('');
  const [componentDescription, setComponentDescription] = useState('');
  const [componentIcon, setComponentIcon] = useState('');
  const [componentCategory, setComponentCategory] = useState('custom');
  const [componentTags, setComponentTags] = useState('');

useEffect(() => {
    if (isAuth) {
      loadComponents();
    } else {
      setIsLoading(false);
    }
  }, [isAuth]);

  const loadComponents = async () => {
    try {
      setIsLoading(true);
      const data = await componentsApi.getAll();
      setComponents(data);
    } catch (err: any) {
      const errorMessage = err.message || err.toString() || 'Неизвестная ошибка';
      setError(`Ошибка загрузки компонентов: ${errorMessage}`);
      console.error('Error loading components:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredComponents = searchQuery
    ? components.filter(component =>
        component.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (component.description && component.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        component.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : selectedCategory === 'all'
      ? components
      : components.filter(component => component.category === selectedCategory);

  const handleCreateComponent = async () => {
    if (!componentName.trim()) {
      alert('Пожалуйста, введите название компонента');
      return;
    }

    try {
      const newComponent = await componentsApi.create({
        name: componentName,
        description: componentDescription,
        icon: componentIcon || 'Component',
        category: componentCategory,
        tags: componentTags.split(',').map(tag => tag.trim()).filter(tag => tag),
        blocks: [],
        connections: []
      });

      setComponents(prev => [newComponent, ...prev]);

setComponentName('');
      setComponentDescription('');
      setComponentIcon('');
      setComponentCategory('custom');
      setComponentTags('');
      setShowCreateDialog(false);

window.dispatchEvent(new CustomEvent('componentUpdated'));

      alert(t?.components?.success || 'Компонент успешно создан');
    } catch (error: any) {
      console.error('Error creating component:', error);
      const errorMessage = error.message || error.toString() || 'Неизвестная ошибка';
      alert(`Ошибка создания компонента: ${errorMessage}`);
    }
  };

  const handleUpdateComponent = async (componentId: number) => {
    try {
      const updatedComponent = await componentsApi.update(componentId, {
        name: componentName,
        description: componentDescription,
        icon: componentIcon,
        category: componentCategory,
        tags: componentTags.split(',').map(tag => tag.trim()).filter(tag => tag)
      });

      setComponents(prev => prev.map(comp =>
        comp.id === componentId ? updatedComponent : comp
      ));

      setEditingComponent(null);
      setComponentName('');
      setComponentDescription('');
      setComponentIcon('');
      setComponentCategory('custom');
      setComponentTags('');
    } catch (error: any) {
      console.error('Error updating component:', error);
      const errorMessage = error.message || error.toString() || 'Неизвестная ошибка';
      alert(`Ошибка обновления компонента: ${errorMessage}`);
    }
  };

  const handleDeleteComponent = async (componentId: number) => {
    if (confirm('Вы уверены, что хотите удалить этот компонент?')) {
      try {
        await componentsApi.delete(componentId);
        setComponents(prev => prev.filter(comp => comp.id !== componentId));

window.dispatchEvent(new CustomEvent('componentUpdated'));
      } catch (error: any) {
        console.error('Error deleting component:', error);
        const errorMessage = error.message || error.toString() || 'Неизвестная ошибка';
        alert(`Ошибка удаления компонента: ${errorMessage}`);
      }
    }
  };

  const handleEditComponent = (component: Component) => {
    setEditingComponent(component.id.toString());
    setComponentName(component.name);
    setComponentDescription(component.description || '');
    setComponentIcon(component.icon);
    setComponentCategory(component.category);
    setComponentTags(component.tags.join(', '));
  };

  const handleLoadComponent = (component: Component) => {
    if (onLoadComponent) {
      onLoadComponent(component);
    }
  };

  const handleExportComponent = (component: Component) => {
    const data = JSON.stringify(component, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${component.name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Preloader isLoading={isLoading} />
      {!isAuth ? (
        <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
          <div className="text-center py-12">
            <ComponentIcon className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">{t?.components?.requireAuth || 'Требуется авторизация'}</h3>
            <p className="text-muted-foreground mb-4">
              {t?.components?.loginToManage || 'Войдите в систему для создания и управления компонентами'}
            </p>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      {}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t?.components?.title || 'Мои компоненты'}</h1>
          <p className="text-muted-foreground">
            {t?.components?.description || 'Создавайте и управляйте переиспользуемыми компонентами архитектуры'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            {t?.components?.createComponent || 'Создать компонент'}
          </Button>
        </div>
      </div>

      {}
      <div className="flex gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder={t?.components?.searchPlaceholder || 'Поиск компонентов...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Категория
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setSelectedCategory('all')}>
              Все категории
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSelectedCategory('custom')}>
              Пользовательские
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSelectedCategory('web')}>
              Веб
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSelectedCategory('api')}>
              API
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSelectedCategory('database')}>
              База данных
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredComponents.map(component => (
          <Card key={component.id} className="group hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <ComponentIcon className="w-5 h-5" />
                    {component.name}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {component.description}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLoadComponent(component)}
                    className="p-1 h-8 w-8"
                    title={t.componentManager.useComponent}
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="p-1 h-8 w-8">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => handleEditComponent(component)}>
                        <Edit className="w-4 h-4 mr-2" />
                        Редактировать
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExportComponent(component)}>
                        <Download className="w-4 h-4 mr-2" />
                        Экспорт
                      </DropdownMenuItem>
                      <Separator />
                      <DropdownMenuItem
                        onClick={() => handleDeleteComponent(component.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Удалить
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {}
                <div className="flex flex-wrap gap-1">
                  {component.tags.slice(0, 3).map(tag => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      <Tag className="w-3 h-3 mr-1" />
                      {tag}
                    </Badge>
                  ))}
                  {component.tags.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{component.tags.length - 3}
                    </Badge>
                  )}
                </div>

                {}
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{component.blocks.length} блоков</span>
                  <span>{component.connections.length} соединений</span>
                </div>

                {}
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    style={{
                      borderColor: '#3b82f6',
                      color: '#3b82f6'
                    }}
                  >
                    {component.category}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {}
      {filteredComponents.length === 0 && (
        <div className="text-center py-12">
          <ComponentIcon className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            {searchQuery ? 'Компоненты не найдены' : 'Нет компонентов'}
          </h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery
              ? 'Попробуйте изменить поисковый запрос'
              : 'Создайте свой первый компонент для переиспользования'
            }
          </p>
          {!searchQuery && (
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Создать компонент
            </Button>
          )}
        </div>
      )}

      {}
      <Dialog open={showCreateDialog || editingComponent !== null} onOpenChange={() => {
        setShowCreateDialog(false);
        setEditingComponent(null);
        setComponentName('');
        setComponentDescription('');
        setComponentIcon('');
        setComponentCategory('custom');
        setComponentTags('');
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingComponent ? 'Редактировать компонент' : 'Создать новый компонент'}
            </DialogTitle>
            <DialogDescription>
              {editingComponent ? 'Измените параметры компонента' : 'Создайте новый переиспользуемый компонент'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="component-name">Название *</Label>
                <Input
                  id="component-name"
                  value={componentName}
                  onChange={(e) => setComponentName(e.target.value)}
                  placeholder={t.componentManager.namePlaceholder}
                />
              </div>
              <div>
                <Label htmlFor="component-category">Категория</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      {componentCategory === 'custom' ? 'Пользовательские' :
                       componentCategory === 'web' ? 'Веб' :
                       componentCategory === 'api' ? 'API' :
                       componentCategory === 'database' ? 'База данных' : 'Выберите категорию'}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setComponentCategory('custom')}>
                      Пользовательские
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setComponentCategory('web')}>
                      Веб
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setComponentCategory('api')}>
                      API
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setComponentCategory('database')}>
                      База данных
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div>
              <Label htmlFor="component-description">Описание</Label>
              <Textarea
                id="component-description"
                value={componentDescription}
                onChange={(e) => setComponentDescription(e.target.value)}
                placeholder={t.componentManager.descriptionPlaceholder}
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="component-tags">Теги (через запятую)</Label>
              <Input
                id="component-tags"
                value={componentTags}
                onChange={(e) => setComponentTags(e.target.value)}
                placeholder="web, api, database, microservice"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowCreateDialog(false);
                  setEditingComponent(null);
                  setComponentName('');
                  setComponentDescription('');
                  setComponentIcon('');
                  setComponentCategory('custom');
                  setComponentTags('');
                }}
              >
                Отмена
              </Button>
              <Button
                onClick={editingComponent ? () => handleUpdateComponent(parseInt(editingComponent)) : handleCreateComponent}
                disabled={!componentName.trim()}
              >
                <Save className="w-4 h-4 mr-2" />
                {editingComponent ? 'Сохранить' : 'Создать'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
        </div>
      )}
    </>
  );
}
