"use client"

import React, { useState } from 'react'
import {
  Undo2, Redo2, Trash2, Upload, Download, Settings,
  Plus, Minus, RotateCcw, Menu, X, ChevronDown,
  Server, Box, Network, Database, Shield, Monitor,
  Container, HardDrive, Scale, Lock, UserCheck, RouterIcon,
  Activity, MessageSquare, GitBranch, Workflow, Cpu, Zap,
  Building2, Factory, Settings2, Bug, Search, BarChart3,
  Terminal, Library, ShieldCheck, Component
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useLanguage } from "@/contexts/LanguageContext"
import { useIsMobile } from "@/hooks/use-mobile"

interface MobileToolbarProps {
  onUndo: () => void
  onRedo: () => void
  onDelete: () => void
  onImport: () => void
  onExport: () => void
  onReset: () => void
  onZoomIn: () => void
  onZoomOut: () => void
  onAddElement: (type: string) => void
  canUndo: boolean
  canRedo: boolean
  hasSelection: boolean
  scale: number
}

const elementCategories = [
  {
    name: 'compute',
    icon: Cpu,
    elements: [
      { type: 'server', icon: Server, name: 'Server' },
      { type: 'container', icon: Container, name: 'Container' },
      { type: 'service', icon: Settings, name: 'Service' }
    ]
  },
  {
    name: 'network',
    icon: Network,
    elements: [
      { type: 'network', icon: Network, name: 'Network' },
      { type: 'load-balancer', icon: Scale, name: 'Load Balancer' },
      { type: 'api-gateway', icon: RouterIcon, name: 'API Gateway' }
    ]
  },
  {
    name: 'storage',
    icon: HardDrive,
    elements: [
      { type: 'database', icon: Database, name: 'Database' },
      { type: 'object-storage', icon: HardDrive, name: 'Object Storage' }
    ]
  },
  {
    name: 'security',
    icon: Shield,
    elements: [
      { type: 'firewall', icon: Shield, name: 'Firewall' },
      { type: 'secrets', icon: Lock, name: 'Secrets' },
      { type: 'classifier', icon: UserCheck, name: 'Classifier' }
    ]
  },
  {
    name: 'monitoring',
    icon: Monitor,
    elements: [
      { type: 'monitoring', icon: Monitor, name: 'Monitoring' },
      { type: 'logging', icon: Terminal, name: 'Logging' },
      { type: 'tracing', icon: Activity, name: 'Tracing' }
    ]
  }
]

export function MobileToolbar({
  onUndo,
  onRedo,
  onDelete,
  onImport,
  onExport,
  onReset,
  onZoomIn,
  onZoomOut,
  onAddElement,
  canUndo,
  canRedo,
  hasSelection,
  scale
}: MobileToolbarProps) {
  const { t } = useLanguage()
  const isMobile = useIsMobile()
  const [isElementsOpen, setIsElementsOpen] = useState(false)

  if (!isMobile) return null

  return (
    <>
      {}
      <div className="mobile-toolbar">
        <div className="flex items-center justify-between w-full">
          {}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onUndo}
              disabled={!canUndo}
              className="h-8 w-8 p-0"
            >
              <Undo2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onRedo}
              disabled={!canRedo}
              className="h-8 w-8 p-0"
            >
              <Redo2 className="h-4 w-4" />
            </Button>
          </div>

          {}
          <Sheet open={isElementsOpen} onOpenChange={setIsElementsOpen}>
            <SheetTrigger asChild>
              <Button variant="default" size="sm" className="h-8 px-3">
                <Plus className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Элементы</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[70vh]">
              <SheetHeader>
                <SheetTitle>Добавить элемент</SheetTitle>
              </SheetHeader>
              <div className="mt-4 space-y-4 overflow-y-auto">
                {elementCategories.map((category) => (
                  <div key={category.name} className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <category.icon className="h-4 w-4" />
                      {category.name.charAt(0).toUpperCase() + category.name.slice(1)}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {category.elements.map((element) => (
                        <Button
                          key={element.type}
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            onAddElement(element.type)
                            setIsElementsOpen(false)
                          }}
                          className="h-auto p-3 flex flex-col items-center gap-2"
                        >
                          <element.icon className="h-5 w-5" />
                          <span className="text-xs">{element.name}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </SheetContent>
          </Sheet>

          {}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onZoomOut}
              className="h-8 w-8 p-0"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <div className="text-xs text-muted-foreground px-1 min-w-12 text-center">
              {Math.round(scale * 100 / 5)}%
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onZoomIn}
              className="h-8 w-8 p-0"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {}
        <div className="flex items-center justify-between w-full mt-2">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onImport}
              className="h-8 w-8 p-0"
            >
              <Upload className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onExport}
              className="h-8 w-8 p-0"
            >
              <Download className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onDelete}
              disabled={!hasSelection}
              className="h-8 w-8 p-0"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="h-8 w-8 p-0"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
