"use client"

import React, { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { 
  Layout, Component, Shield, CloudUpload, 
  FolderOpen, FolderPlus, Settings, UserCheck,
  ChevronRight, ChevronDown
} from "lucide-react"
import { useLanguage } from "@/contexts/LanguageContext"
import { useIsMobile } from "@/hooks/use-mobile"

interface MobileNavigationProps {
  user?: {
    id: number;
    username: string;
    email: string;
  } | null;
  onLogin?: () => void;
  onLogout?: () => void;
  onLoadProject?: (schema: string) => void;
  onNewProject?: () => void;
  onSaveProject?: () => void;
  onExport?: () => void;
  onSettings?: () => void;
}

export function MobileNavigation({
  user,
  onLogin,
  onLogout,
  onLoadProject,
  onNewProject,
  onSaveProject,
  onExport,
  onSettings
}: MobileNavigationProps) {
  const { t, isLoaded } = useLanguage()
  const isMobile = useIsMobile()
  const [isOpen, setIsOpen] = useState(false)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    templates: false,
    projects: false,
    tools: false
  })

  if (!isMobile) return null

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const handleAction = (action: () => void) => {
    action()
    setIsOpen(false)
  }

  const menuItems = [
    {
      title: isLoaded ? t?.sidebar?.newScheme : 'Новая схема',
      icon: Layout,
      action: () => {
        if (confirm(t?.common?.confirmNewScheme || 'Вы уверены, что хотите создать новую схему? Все несохраненные изменения будут потеряны.')) {
          window.dispatchEvent(new CustomEvent('clearCanvas'))
        }
      }
    },
    {
      title: isLoaded ? t?.sidebar?.templates : 'Шаблоны',
      icon: Layout,
      hasSubmenu: true,
      section: 'templates',
      items: [
        {
          title: isLoaded ? t?.sidebar?.basicArchitecture : 'Базовая архитектура',
          action: () => window.dispatchEvent(new CustomEvent('loadTemplate', { detail: { templateName: 'basicArchitecture' } }))
        },
        {
          title: isLoaded ? t?.sidebar?.microservices : 'Микросервисы',
          action: () => window.dispatchEvent(new CustomEvent('loadTemplate', { detail: { templateName: 'microservices' } }))
        },
        {
          title: 'CI/CD Pipeline',
          action: () => window.dispatchEvent(new CustomEvent('loadTemplate', { detail: { templateName: 'cicdPipeline' } }))
        },
        {
          title: isLoaded ? t?.sidebar?.monitoring : 'Мониторинг',
          action: () => window.dispatchEvent(new CustomEvent('loadTemplate', { detail: { templateName: 'monitoring' } }))
        }
      ]
    },
    ...(user ? [{
      title: isLoaded ? t?.sidebar?.myComponents : 'Мои компоненты',
      icon: Component,
      action: () => window.location.href = '/component'
    }] : []),
    {
      title: 'Проекты',
      icon: FolderOpen,
      hasSubmenu: true,
      section: 'projects',
      items: [
        {
          title: 'Загрузить проект',
          icon: FolderOpen,
          action: () => {
            if (onLoadProject) {
              // Здесь можно добавить логику для выбора проекта
              // Пока что просто закрываем меню
            }
          }
        },
        {
          title: 'Новый проект',
          icon: FolderPlus,
          action: () => {
            if (onNewProject) {
              onNewProject()
            }
          }
        },
        {
          title: 'Сохранить проект',
          icon: FolderPlus,
          action: () => {
            if (!user) {
              window.dispatchEvent(new CustomEvent('openAuthModal'))
            } else {
              window.dispatchEvent(new CustomEvent('saveProject'))
            }
          }
        }
      ]
    },
    {
      title: 'Инструменты',
      icon: Settings,
      hasSubmenu: true,
      section: 'tools',
      items: [
        {
          title: isLoaded ? t.sidebar?.export || 'Экспорт' : 'Экспорт',
          action: () => {
            if (onExport) {
              onExport()
            }
          }
        },
        {
          title: isLoaded ? t.sidebar?.settings || 'Настройки' : 'Настройки',
          action: () => {
            if (onSettings) {
              onSettings()
            }
          }
        }
      ]
    }
  ]

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Layout className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80">
        <SheetHeader>
          <SheetTitle>Меню</SheetTitle>
        </SheetHeader>
        
        <div className="mt-6 space-y-2">
          {menuItems.map((item, index) => (
            <div key={index}>
              <Button
                variant="ghost"
                className="w-full justify-start h-auto p-3"
                onClick={() => {
                  if (item.hasSubmenu) {
                    toggleSection(item.section!)
                  } else {
                    handleAction(item.action!)
                  }
                }}
              >
                <item.icon className="h-4 w-4 mr-3" />
                <span className="flex-1 text-left">{item.title}</span>
                {item.hasSubmenu && (
                  expandedSections[item.section!] ? 
                    <ChevronDown className="h-4 w-4" /> : 
                    <ChevronRight className="h-4 w-4" />
                )}
              </Button>
              
              {item.hasSubmenu && expandedSections[item.section!] && (
                <div className="ml-6 space-y-1 mt-1">
                  {item.items?.map((subItem, subIndex) => (
                    <Button
                      key={subIndex}
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start h-auto p-2 text-sm"
                      onClick={() => handleAction(subItem.action!)}
                    >
                      {'icon' in subItem && subItem.icon && <subItem.icon className="h-3 w-3 mr-2" />}
                      <span className="flex-1 text-left">{subItem.title}</span>
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Пользовательская секция */}
        <div className="mt-8 pt-4 border-t">
          {user ? (
            <div className="space-y-2">
              <div className="px-3 py-2 text-sm text-muted-foreground">
                {user.username}
              </div>
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={() => handleAction(onLogout || (() => {}))}
              >
                <UserCheck className="h-4 w-4 mr-3" />
                Выйти
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={() => handleAction(onLogin || (() => {}))}
            >
              <UserCheck className="h-4 w-4 mr-3" />
              Войти
            </Button>
          )}
        </div>

        {/* Внешние ссылки */}
        <div className="mt-4 pt-4 border-t">
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => window.open('https://sourcecraft.dev/nextlevel/aezadocker', '_blank')}
          >
            <CloudUpload className="h-4 w-4 mr-3" />
            SourceCraft
          </Button>
          
          {user && (user.username === 'admin' || user.email === 'admin@aeza.com') && (
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={() => window.location.href = '/admin'}
            >
              <Shield className="h-4 w-4 mr-3" />
              Админ панель
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
