'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Component
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface QuickAccessProps {
  onOpenComponents?: () => void;
}

export function QuickAccess({ onOpenComponents }: QuickAccessProps) {
  const { t } = useLanguage();

  return (
    <div className="flex items-center gap-2">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenComponents}
              className="flex items-center gap-2"
            >
              <Component className="w-4 h-4" />
              {t.sidebar.myComponents}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>{t.sidebar.myComponents}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
