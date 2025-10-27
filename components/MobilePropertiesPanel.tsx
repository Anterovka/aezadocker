"use client"

import React from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useIsMobile } from "@/hooks/use-mobile"
import { Block } from "@/app/page"

interface MobilePropertiesPanelProps {
  block: Block | null
  isOpen: boolean
  onClose: () => void
  onUpdate: (blockId: string, updates: Partial<Block>) => void
}

export function MobilePropertiesPanel({
  block,
  isOpen,
  onClose,
  onUpdate
}: MobilePropertiesPanelProps) {
  const isMobile = useIsMobile()

  if (!isMobile || !block) return null

  const handlePropertyChange = (property: string, value: any) => {
    onUpdate(block.id, {
      properties: {
        ...block.properties,
        [property]: value
      }
    })
  }

  const handleTextChange = (text: string) => {
    onUpdate(block.id, { text })
  }

  const renderPropertyInput = (label: string, property: string, type: 'text' | 'number' | 'select' = 'text', options?: string[]) => {
    const value = block.properties?.[property as keyof typeof block.properties] || ''

    switch (type) {
      case 'number':
        return (
          <div className="space-y-2">
            <Label htmlFor={property} className="text-sm font-medium">
              {label}
            </Label>
            <Input
              id={property}
              type="number"
              value={value as number}
              onChange={(e) => handlePropertyChange(property, parseInt(e.target.value) || 0)}
              className="w-full"
            />
          </div>
        )

      case 'select':
        return (
          <div className="space-y-2">
            <Label htmlFor={property} className="text-sm font-medium">
              {label}
            </Label>
            <Select
              value={value as string}
              onValueChange={(value) => handlePropertyChange(property, value)}
            >
              <SelectTrigger>
                <SelectValue placeholder={`Выберите ${label.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {options?.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )

      default:
        return (
          <div className="space-y-2">
            <Label htmlFor={property} className="text-sm font-medium">
              {label}
            </Label>
            <Input
              id={property}
              type="text"
              value={value as string}
              onChange={(e) => handlePropertyChange(property, e.target.value)}
              className="w-full"
            />
          </div>
        )
    }
  }

  const renderTypeSpecificProperties = () => {
    switch (block.type) {
      case 'server':
        return (
          <div className="space-y-4">
            {renderPropertyInput('CPU (cores)', 'cpu', 'number')}
            {renderPropertyInput('Memory (GB)', 'memory', 'number')}
            {renderPropertyInput('Storage (GB)', 'storage', 'number')}
            {renderPropertyInput('OS', 'os', 'select', ['Ubuntu', 'CentOS', 'Debian', 'Windows'])}
            {renderPropertyInput('IP Address', 'ip', 'text')}
          </div>
        )

      case 'container':
        return (
          <div className="space-y-4">
            {renderPropertyInput('Image', 'image', 'text')}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Ports</Label>
              <Textarea
                placeholder="8080, 3000, 5432"
                value={block.properties?.ports?.join(', ') || ''}
                onChange={(e) => {
                  const ports = e.target.value.split(',').map(p => parseInt(p.trim())).filter(p => !isNaN(p))
                  handlePropertyChange('ports', ports)
                }}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Environment Variables</Label>
              <Textarea
                placeholder="NODE_ENV=production&#10;DATABASE_URL=postgres://..."
                value={block.properties?.environment ?
                  Object.entries(block.properties.environment).map(([k, v]) => `${k}=${v}`).join('\n') : ''
                }
                onChange={(e) => {
                  const env = e.target.value.split('\n').reduce((acc, line) => {
                    const [key, value] = line.split('=')
                    if (key && value) acc[key.trim()] = value.trim()
                    return acc
                  }, {} as Record<string, string>)
                  handlePropertyChange('environment', env)
                }}
                className="w-full"
              />
            </div>
          </div>
        )

      case 'network':
        return (
          <div className="space-y-4">
            {renderPropertyInput('Subnet', 'subnet', 'text')}
            {renderPropertyInput('Gateway', 'gateway', 'text')}
            {renderPropertyInput('Driver', 'driver', 'select', ['bridge', 'host', 'overlay', 'macvlan'])}
          </div>
        )

      case 'database':
        return (
          <div className="space-y-4">
            {renderPropertyInput('Engine', 'engine', 'select', ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis'])}
            {renderPropertyInput('Version', 'version', 'text')}
          </div>
        )

      case 'load-balancer':
        return (
          <div className="space-y-4">
            {renderPropertyInput('Algorithm', 'algorithm', 'select', ['round-robin', 'least-connections', 'ip-hash'])}
          </div>
        )

      case 'firewall':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Rules</Label>
              <Textarea
                placeholder="Allow: 80, 443&#10;Deny: 22"
                value={block.properties?.rules?.join('\n') || ''}
                onChange={(e) => {
                  const rules = e.target.value.split('\n').filter(rule => rule.trim())
                  handlePropertyChange('rules', rules)
                }}
                className="w-full"
              />
            </div>
          </div>
        )

      default:
        return (
          <div className="text-sm text-muted-foreground">
            Нет специальных свойств для этого типа элемента
          </div>
        )
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="bottom" className="h-[80vh]">
        <SheetHeader>
          <SheetTitle>Свойства элемента</SheetTitle>
        </SheetHeader>

        <div className="mt-4 space-y-6 overflow-y-auto">
          {}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="text" className="text-sm font-medium">
                Название
              </Label>
              <Input
                id="text"
                value={block.text}
                onChange={(e) => handleTextChange(e.target.value)}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type" className="text-sm font-medium">
                Тип
              </Label>
              <Input
                id="type"
                value={block.type}
                disabled
                className="w-full bg-muted"
              />
            </div>
          </div>

          {}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground">
              Специальные свойства
            </h3>
            {renderTypeSpecificProperties()}
          </div>

          {}
          <div className="flex gap-2 pt-4 border-t">
            <Button onClick={onClose} className="flex-1">
              Закрыть
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
