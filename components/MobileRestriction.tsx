"use client"

import React from 'react'
import { Monitor, Smartphone, Laptop } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/contexts/LanguageContext"

export function MobileRestriction() {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="max-w-md w-full space-y-6 text-center">
        <div className="flex justify-center">
          <div className="relative">
            <Monitor className="h-20 w-20 text-muted-foreground" />
            <Smartphone className="h-10 w-10 text-destructive absolute -bottom-2 -right-2" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">
            {t?.common?.mobileRestriction?.title || 'Приложение не поддерживает мобильные устройства'}
          </h1>
          <p className="text-muted-foreground">
            {t?.common?.mobileRestriction?.description || 
              'Это приложение предназначено для использования на настольных компьютерах и планшетах в альбомной ориентации.'}
          </p>
        </div>

        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Laptop className="h-5 w-5" />
            <span>
              {t?.common?.mobileRestriction?.recommended || 'Рекомендуется использовать на компьютере'}
            </span>
          </div>

          <div className="border-t pt-4 space-y-2">
            <p className="text-sm text-muted-foreground">
              {t?.common?.mobileRestriction?.alternative || 
                'Пожалуйста, откройте это приложение на компьютере для полного функционала.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
