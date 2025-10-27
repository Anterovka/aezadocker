'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Template, CustomComponent, CustomIcon, TemplateCategory, UserTemplate } from '@/app/types/templates';

interface TemplateContextType {
  templates: Template[];
  customComponents: CustomComponent[];
  customIcons: CustomIcon[];
  categories: TemplateCategory[];
  userTemplates: UserTemplate[];
  favorites: string[];

createTemplate: (template: Omit<Template, 'id' | 'createdAt' | 'updatedAt' | 'downloads'>) => Promise<Template>;
  updateTemplate: (id: string, template: Partial<Template>) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;
  duplicateTemplate: (id: string) => Promise<Template>;
  exportTemplate: (id: string) => Promise<string>;
  importTemplate: (templateData: string) => Promise<Template>;

createCustomComponent: (component: Omit<CustomComponent, 'id' | 'createdAt' | 'updatedAt'>) => Promise<CustomComponent>;
  updateCustomComponent: (id: string, component: Partial<CustomComponent>) => Promise<void>;
  deleteCustomComponent: (id: string) => Promise<void>;

createCustomIcon: (icon: Omit<CustomIcon, 'id' | 'createdAt'>) => Promise<CustomIcon>;
  updateCustomIcon: (id: string, icon: Partial<CustomIcon>) => Promise<void>;
  deleteCustomIcon: (id: string) => Promise<void>;

toggleFavorite: (templateId: string) => void;
  isFavorite: (templateId: string) => boolean;

searchTemplates: (query: string) => Template[];
  filterTemplatesByCategory: (categoryId: string) => Template[];
  getTemplatesByTag: (tag: string) => Template[];

isLoading: boolean;
  error: string | null;
}

const TemplateContext = createContext<TemplateContextType | undefined>(undefined);

const defaultCategories: TemplateCategory[] = [
  {
    id: 'architecture',
    name: 'Архитектура',
    description: 'Базовые архитектурные паттерны',
    icon: 'Building',
    color: '#3B82F6'
  },
  {
    id: 'microservices',
    name: 'Микросервисы',
    description: 'Микросервисная архитектура',
    icon: 'Network',
    color: '#10B981'
  },
  {
    id: 'cicd',
    name: 'CI/CD',
    description: 'Конвейеры непрерывной интеграции',
    icon: 'GitBranch',
    color: '#F59E0B'
  },
  {
    id: 'monitoring',
    name: 'Мониторинг',
    description: 'Системы мониторинга и логирования',
    icon: 'Activity',
    color: '#EF4444'
  },
  {
    id: 'security',
    name: 'Безопасность',
    description: 'Архитектура безопасности',
    icon: 'Shield',
    color: '#8B5CF6'
  },
  {
    id: 'database',
    name: 'Базы данных',
    description: 'Архитектуры баз данных',
    icon: 'Database',
    color: '#06B6D4'
  },
  {
    id: 'cloud',
    name: 'Облачные решения',
    description: 'AWS, Azure, GCP архитектуры',
    icon: 'Cloud',
    color: '#84CC16'
  },
  {
    id: 'custom',
    name: 'Пользовательские',
    description: 'Ваши собственные шаблоны',
    icon: 'User',
    color: '#6B7280'
  }
];

const defaultTemplates: Template[] = [
  {
    id: 'basic-architecture',
    name: 'Базовая архитектура',
    description: 'Простая архитектура с веб-сервером и базой данных',
    category: 'architecture',
    tags: ['web', 'database', 'basic'],
    blocks: [
      { id: 'web-1', type: 'server', x: 100, y: 100, width: 120, height: 80, text: 'Web Server', isSelected: false },
      { id: 'db-1', type: 'database', x: 300, y: 100, width: 120, height: 80, text: 'Database', isSelected: false }
    ],
    connections: [
      { id: 'conn-1', from: 'web-1', to: 'db-1', label: 'API calls' }
    ],
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    downloads: 0
  },
  {
    id: 'microservices-pattern',
    name: 'Микросервисы',
    description: 'Архитектура микросервисов с API Gateway',
    category: 'microservices',
    tags: ['microservices', 'api-gateway', 'distributed'],
    blocks: [
      { id: 'gateway-1', type: 'server', x: 200, y: 50, width: 120, height: 80, text: 'API Gateway', isSelected: false },
      { id: 'auth-1', type: 'server', x: 50, y: 200, width: 120, height: 80, text: 'Auth Service', isSelected: false },
      { id: 'user-1', type: 'server', x: 200, y: 200, width: 120, height: 80, text: 'User Service', isSelected: false },
      { id: 'order-1', type: 'server', x: 350, y: 200, width: 120, height: 80, text: 'Order Service', isSelected: false },
      { id: 'db-1', type: 'database', x: 200, y: 350, width: 120, height: 80, text: 'Database', isSelected: false }
    ],
    connections: [
      { id: 'conn-1', from: 'gateway-1', to: 'auth-1' },
      { id: 'conn-2', from: 'gateway-1', to: 'user-1' },
      { id: 'conn-3', from: 'gateway-1', to: 'order-1' },
      { id: 'conn-4', from: 'auth-1', to: 'db-1' },
      { id: 'conn-5', from: 'user-1', to: 'db-1' },
      { id: 'conn-6', from: 'order-1', to: 'db-1' }
    ],
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    downloads: 0
  },
  {
    id: 'cicd-pipeline',
    name: 'CI/CD Pipeline',
    description: 'Конвейер непрерывной интеграции и развертывания',
    category: 'cicd',
    tags: ['ci-cd', 'deployment', 'automation'],
    blocks: [
      { id: 'git-1', type: 'server', x: 50, y: 100, width: 120, height: 80, text: 'Git Repository', isSelected: false },
      { id: 'ci-1', type: 'server', x: 200, y: 100, width: 120, height: 80, text: 'CI Server', isSelected: false },
      { id: 'test-1', type: 'server', x: 350, y: 100, width: 120, height: 80, text: 'Test Environment', isSelected: false },
      { id: 'prod-1', type: 'server', x: 200, y: 250, width: 120, height: 80, text: 'Production', isSelected: false },
      { id: 'monitor-1', type: 'server', x: 350, y: 250, width: 120, height: 80, text: 'Monitoring', isSelected: false }
    ],
    connections: [
      { id: 'conn-1', from: 'git-1', to: 'ci-1', label: 'push' },
      { id: 'conn-2', from: 'ci-1', to: 'test-1', label: 'build & test' },
      { id: 'conn-3', from: 'test-1', to: 'prod-1', label: 'deploy' },
      { id: 'conn-4', from: 'prod-1', to: 'monitor-1', label: 'metrics' }
    ],
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    downloads: 0
  },
  {
    id: 'monitoring-stack',
    name: 'Мониторинг',
    description: 'Полноценный стек мониторинга приложений',
    category: 'monitoring',
    tags: ['monitoring', 'logging', 'metrics', 'alerting'],
    blocks: [
      { id: 'app-1', type: 'server', x: 100, y: 100, width: 120, height: 80, text: 'Application', isSelected: false },
      { id: 'prometheus-1', type: 'server', x: 300, y: 100, width: 120, height: 80, text: 'Prometheus', isSelected: false },
      { id: 'grafana-1', type: 'server', x: 500, y: 100, width: 120, height: 80, text: 'Grafana', isSelected: false },
      { id: 'elastic-1', type: 'server', x: 300, y: 250, width: 120, height: 80, text: 'Elasticsearch', isSelected: false },
      { id: 'kibana-1', type: 'server', x: 500, y: 250, width: 120, height: 80, text: 'Kibana', isSelected: false },
      { id: 'alertmanager-1', type: 'server', x: 100, y: 250, width: 120, height: 80, text: 'AlertManager', isSelected: false }
    ],
    connections: [
      { id: 'conn-1', from: 'app-1', to: 'prometheus-1', label: 'metrics' },
      { id: 'conn-2', from: 'prometheus-1', to: 'grafana-1', label: 'data' },
      { id: 'conn-3', from: 'app-1', to: 'elastic-1', label: 'logs' },
      { id: 'conn-4', from: 'elastic-1', to: 'kibana-1', label: 'data' },
      { id: 'conn-5', from: 'prometheus-1', to: 'alertmanager-1', label: 'alerts' }
    ],
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    downloads: 0
  }
];

export function TemplateProvider({ children }: { children: ReactNode }) {
  const [templates, setTemplates] = useState<Template[]>(defaultTemplates);
  const [customComponents, setCustomComponents] = useState<CustomComponent[]>([]);
  const [customIcons, setCustomIcons] = useState<CustomIcon[]>([]);
  const [categories] = useState<TemplateCategory[]>(defaultCategories);
  const [userTemplates, setUserTemplates] = useState<UserTemplate[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

useEffect(() => {
    try {

      const user = JSON.parse(localStorage.getItem('user') || 'null');
      const userId = user?.id?.toString() || 'anonymous';
      setCurrentUserId(userId);

      const savedTemplates = localStorage.getItem(`userTemplates_${userId}`);
      if (savedTemplates) {
        setUserTemplates(JSON.parse(savedTemplates));
      }

      const savedCustomComponents = localStorage.getItem(`customComponents_${userId}`);
      if (savedCustomComponents) {
        setCustomComponents(JSON.parse(savedCustomComponents));
      }

      const savedCustomIcons = localStorage.getItem(`customIcons_${userId}`);
      if (savedCustomIcons) {
        setCustomIcons(JSON.parse(savedCustomIcons));
      }

      const savedFavorites = localStorage.getItem(`templateFavorites_${userId}`);
      if (savedFavorites) {
        setFavorites(JSON.parse(savedFavorites));
      }
    } catch (err) {
      console.error('Error loading template data:', err);
      setError('Ошибка загрузки данных шаблонов');
    }
  }, []);

useEffect(() => {
    if (currentUserId) {
      localStorage.setItem(`userTemplates_${currentUserId}`, JSON.stringify(userTemplates));
    }
  }, [userTemplates, currentUserId]);

  useEffect(() => {
    if (currentUserId) {
      localStorage.setItem(`customComponents_${currentUserId}`, JSON.stringify(customComponents));
    }
  }, [customComponents, currentUserId]);

  useEffect(() => {
    if (currentUserId) {
      localStorage.setItem(`customIcons_${currentUserId}`, JSON.stringify(customIcons));
    }
  }, [customIcons, currentUserId]);

  useEffect(() => {
    if (currentUserId) {
      localStorage.setItem(`templateFavorites_${currentUserId}`, JSON.stringify(favorites));
    }
  }, [favorites, currentUserId]);

  const createTemplate = async (templateData: Omit<Template, 'id' | 'createdAt' | 'updatedAt' | 'downloads'>): Promise<Template> => {
    setIsLoading(true);
    try {
      const newTemplate: Template = {
        ...templateData,
        id: `template-${Date.now()}`,
        createdAt: new Date(),
        updatedAt: new Date(),
        downloads: 0
      };

      const userTemplate: UserTemplate = {
        ...newTemplate,
        isFavorite: false
      };

      setUserTemplates(prev => [...prev, userTemplate]);
      return newTemplate;
    } catch (err) {
      setError('Ошибка создания шаблона');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateTemplate = async (id: string, templateData: Partial<Template>): Promise<void> => {
    setIsLoading(true);
    try {
      setUserTemplates(prev =>
        prev.map(template =>
          template.id === id
            ? { ...template, ...templateData, updatedAt: new Date() }
            : template
        )
      );
    } catch (err) {
      setError('Ошибка обновления шаблона');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTemplate = async (id: string): Promise<void> => {
    setIsLoading(true);
    try {
      setUserTemplates(prev => prev.filter(template => template.id !== id));
      setFavorites(prev => prev.filter(favId => favId !== id));
    } catch (err) {
      setError('Ошибка удаления шаблона');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const duplicateTemplate = async (id: string): Promise<Template> => {
    const template = [...templates, ...userTemplates].find(t => t.id === id);
    if (!template) {
      throw new Error('Шаблон не найден');
    }

    const duplicatedTemplate = {
      ...template,
      name: `${template.name} (копия)`,
      isPublic: false,
      authorId: undefined
    };

    return createTemplate(duplicatedTemplate);
  };

  const exportTemplate = async (id: string): Promise<string> => {
    const template = [...templates, ...userTemplates].find(t => t.id === id);
    if (!template) {
      throw new Error('Шаблон не найден');
    }

    return JSON.stringify(template, null, 2);
  };

  const importTemplate = async (templateData: string): Promise<Template> => {
    try {
      const template = JSON.parse(templateData) as Template;
      return createTemplate(template);
    } catch (err) {
      throw new Error('Неверный формат шаблона');
    }
  };

  const createCustomComponent = async (componentData: Omit<CustomComponent, 'id' | 'createdAt' | 'updatedAt'>): Promise<CustomComponent> => {
    setIsLoading(true);
    try {
      const newComponent: CustomComponent = {
        ...componentData,
        id: `component-${Date.now()}`,
        authorId: currentUserId || 'anonymous',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      setCustomComponents(prev => [...prev, newComponent]);
      return newComponent;
    } catch (err) {
      setError('Ошибка создания компонента');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateCustomComponent = async (id: string, componentData: Partial<CustomComponent>): Promise<void> => {
    setIsLoading(true);
    try {
      setCustomComponents(prev =>
        prev.map(component =>
          component.id === id
            ? { ...component, ...componentData, updatedAt: new Date() }
            : component
        )
      );
    } catch (err) {
      setError('Ошибка обновления компонента');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteCustomComponent = async (id: string): Promise<void> => {
    setIsLoading(true);
    try {
      setCustomComponents(prev => prev.filter(component => component.id !== id));
    } catch (err) {
      setError('Ошибка удаления компонента');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const createCustomIcon = async (iconData: Omit<CustomIcon, 'id' | 'createdAt'>): Promise<CustomIcon> => {
    setIsLoading(true);
    try {
      const newIcon: CustomIcon = {
        ...iconData,
        id: `icon-${Date.now()}`,
        createdAt: new Date()
      };

      setCustomIcons(prev => [...prev, newIcon]);
      return newIcon;
    } catch (err) {
      setError('Ошибка создания иконки');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateCustomIcon = async (id: string, iconData: Partial<CustomIcon>): Promise<void> => {
    setIsLoading(true);
    try {
      setCustomIcons(prev =>
        prev.map(icon =>
          icon.id === id
            ? { ...icon, ...iconData }
            : icon
        )
      );
    } catch (err) {
      setError('Ошибка обновления иконки');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteCustomIcon = async (id: string): Promise<void> => {
    setIsLoading(true);
    try {
      setCustomIcons(prev => prev.filter(icon => icon.id !== id));
    } catch (err) {
      setError('Ошибка удаления иконки');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = (templateId: string): void => {
    setFavorites(prev => {
      if (prev.includes(templateId)) {
        return prev.filter(id => id !== templateId);
      } else {
        return [...prev, templateId];
      }
    });

    setUserTemplates(prev =>
      prev.map(template =>
        template.id === templateId
          ? { ...template, isFavorite: !template.isFavorite }
          : template
      )
    );
  };

  const isFavorite = (templateId: string): boolean => {
    return favorites.includes(templateId);
  };

  const searchTemplates = (query: string): Template[] => {
    const allTemplates = [...templates, ...userTemplates];
    const lowercaseQuery = query.toLowerCase();

    return allTemplates.filter(template =>
      template.name.toLowerCase().includes(lowercaseQuery) ||
      template.description.toLowerCase().includes(lowercaseQuery) ||
      template.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    );
  };

  const filterTemplatesByCategory = (categoryId: string): Template[] => {
    const allTemplates = [...templates, ...userTemplates];
    return allTemplates.filter(template => template.category === categoryId);
  };

  const getTemplatesByTag = (tag: string): Template[] => {
    const allTemplates = [...templates, ...userTemplates];
    return allTemplates.filter(template => template.tags.includes(tag));
  };

  const value: TemplateContextType = {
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
    updateCustomComponent,
    deleteCustomComponent,
    createCustomIcon,
    updateCustomIcon,
    deleteCustomIcon,
    toggleFavorite,
    isFavorite,
    searchTemplates,
    filterTemplatesByCategory,
    getTemplatesByTag,
    isLoading,
    error
  };

  return (
    <TemplateContext.Provider value={value}>
      {children}
    </TemplateContext.Provider>
  );
}

export function useTemplates() {
  const context = useContext(TemplateContext);
  if (context === undefined) {
    throw new Error('useTemplates must be used within a TemplateProvider');
  }
  return context;
}
