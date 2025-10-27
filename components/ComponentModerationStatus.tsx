'use client';

import React from 'react';
import { Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ComponentModerationStatusProps {
  isApproved: boolean;
  moderationMode: 'automatic' | 'manual';
}

export function ComponentModerationStatus({
  isApproved,
  moderationMode
}: ComponentModerationStatusProps) {
  if (moderationMode === 'automatic') {
    return (
      <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
        <CheckCircle className="w-3 h-3 mr-1" />
        Автоматически одобрен
      </Badge>
    );
  }

  if (isApproved) {
    return (
      <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
        <CheckCircle className="w-3 h-3 mr-1" />
        Одобрен
      </Badge>
    );
  }

  return (
    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400">
      <Clock className="w-3 h-3 mr-1" />
      Ожидает модерации
    </Badge>
  );
}
