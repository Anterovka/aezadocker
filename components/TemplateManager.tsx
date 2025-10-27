'use client';

import React, { useState } from 'react';
import { useTemplates } from '@/contexts/TemplateContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Template, CustomComponent, CustomIcon } from '@/app/types/templates';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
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
  Heart,
  Download,
  Upload,
  Copy,
  Edit,
  Trash2,
  Plus,
  Search,
  Filter,
  Star,
  Eye,
  EyeOff,
  Tag,
  Palette,
  Component,
  FileText
} from 'lucide-react';

interface TemplateManagerProps {
  onLoadTemplate?: (template: Template) => void;
  onSaveAsTemplate?: () => void;
}

export function TemplateManager({ onLoadTemplate, onSaveAsTemplate }: TemplateManagerProps) {
  const { t } = useLanguage();
  const {
    templates,
    customComponents,
    customIcons,
    categories,
    userTemplates,
    favorites,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    duplicateTemplate,
    exportTemplate,
    importTemplate,
    createCustomComponent,
    createCustomIcon,
    toggleFavorite,
    isFavorite,
    searchTemplates,
    filterTemplatesByCategory,
    isLoading
  } = useTemplates();

  const [activeTab, setActiveTab] = useState<'templates' | 'components' | 'icons'>('templates');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importData, setImportData] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const allTemplates = [...templates, ...userTemplates];
  const filteredTemplates = searchQuery
    ? searchTemplates(searchQuery)
    : selectedCategory === 'all'
      ? allTemplates
      : filterTemplatesByCategory(selectedCategory);

  const handleLoadTemplate = (template: Template) => {
    if (onLoadTemplate) {
      onLoadTemplate(template);
    }
  };

  const handleDuplicateTemplate = async (template: Template) => {
    try {
      await duplicateTemplate(template.id);
    } catch (error) {
      console.error('Error duplicating template:', error);
    }
  };

  const handleExportTemplate = async (template: Template) => {
    try {
      const data = await exportTemplate(template.id);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${template.name}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting template:', error);
    }
  };

  const handleImportTemplate = async () => {
    try {
      await importTemplate(importData);
      setImportData('');
      setShowImportDialog(false);
    } catch (error) {
      console.error('Error importing template:', error);
    }
  };

  const handleToggleFavorite = (templateId: string) => {
    toggleFavorite(templateId);
  };

  const handleDeleteTemplate = async (templateId: string) => {
    if (confirm('Вы уверены, что хотите удалить этот шаблон?')) {
      try {
        await deleteTemplate(templateId);
      } catch (error) {
        console.error('Error deleting template:', error);
      }
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      {}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Управление шаблонами</h1>
          <p className="text-muted-foreground">
            Просматривайте и используйте готовые шаблоны архитектуры
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowImportDialog(true)} variant="outline">
            <Upload className="w-4 h-4 mr-2" />
            Импорт
          </Button>
        </div>
      </div>

      {}
      <div className="flex space-x-1 bg-muted p-1 rounded-lg w-fit">
        <Button
          variant={activeTab === 'templates' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('templates')}
          className="flex items-center gap-2"
        >
          <FileText className="w-4 h-4" />
          Шаблоны ({allTemplates.length})
        </Button>
        <Button
          variant={activeTab === 'components' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('components')}
          className="flex items-center gap-2"
        >
          <Component className="w-4 h-4" />
          Компоненты ({customComponents.length})
        </Button>
        <Button
          variant={activeTab === 'icons' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('icons')}
          className="flex items-center gap-2"
        >
          <Palette className="w-4 h-4" />
          Иконки ({customIcons.length})
        </Button>
      </div>

      {}
      <div className="flex gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder={t.templateManager.searchPlaceholder}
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
            {categories.map(category => (
              <DropdownMenuItem
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map(template => (
            <Card key={template.id} className="group hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {template.description}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleFavorite(template.id)}
                      className="p-1 h-8 w-8"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFavorite(template.id) ? 'fill-red-500 text-red-500' : ''
                        }`}
                      />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="p-1 h-8 w-8">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => handleLoadTemplate(template)}>
                          Загрузить
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDuplicateTemplate(template)}>
                          <Copy className="w-4 h-4 mr-2" />
                          Дублировать
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleExportTemplate(template)}>
                          <Download className="w-4 h-4 mr-2" />
                          Экспорт
                        </DropdownMenuItem>
                        <Separator />
                        <DropdownMenuItem
                          onClick={() => handleDeleteTemplate(template.id)}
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
                    {template.tags.slice(0, 3).map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        <Tag className="w-3 h-3 mr-1" />
                        {tag}
                      </Badge>
                    ))}
                    {template.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{template.tags.length - 3}
                      </Badge>
                    )}
                  </div>

                  {}
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{template.blocks.length} блоков</span>
                    <span>{template.connections.length} соединений</span>
                    <span>{template.downloads} загрузок</span>
                  </div>

                  {}
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      style={{
                        borderColor: categories.find(c => c.id === template.category)?.color,
                        color: categories.find(c => c.id === template.category)?.color
                      }}
                    >
                      {categories.find(c => c.id === template.category)?.name || template.category}
                    </Badge>
                    {template.isPublic ? (
                      <Badge variant="default" className="text-xs">
                        <Eye className="w-3 h-3 mr-1" />
                        Публичный
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">
                        <EyeOff className="w-3 h-3 mr-1" />
                        Приватный
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {}
      {activeTab === 'components' && (
        <div className="text-center py-12">
          <Component className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Пользовательские компоненты</h3>
          <p className="text-muted-foreground mb-4">
            Создавайте переиспользуемые компоненты архитектуры
          </p>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Создать компонент
          </Button>
        </div>
      )}

      {}
      {activeTab === 'icons' && (
        <div className="text-center py-12">
          <Palette className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Кастомные иконки</h3>
          <p className="text-muted-foreground mb-4">
            Добавляйте собственные иконки для блоков
          </p>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Добавить иконку
          </Button>
        </div>
      )}

      {}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Импорт шаблона</DialogTitle>
            <DialogDescription>
              Вставьте JSON данные шаблона для импорта
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="import-data">JSON данные</Label>
              <textarea
                id="import-data"
                value={importData}
                onChange={(e) => setImportData(e.target.value)}
                className="w-full h-32 p-3 border rounded-md font-mono text-sm"
                placeholder={t.templateManager.jsonPlaceholder}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowImportDialog(false)}>
                Отмена
              </Button>
              <Button onClick={handleImportTemplate} disabled={!importData.trim()}>
                Импорт
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}
