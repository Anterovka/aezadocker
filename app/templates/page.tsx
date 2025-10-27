'use client';

import React from 'react';
import { TemplateManager } from '@/components/TemplateManager';

export default function TemplatesPage() {
  return (
    <div className="min-h-screen bg-background mobile-p-4">
      <div className="max-w-7xl mx-auto">
        <TemplateManager />
      </div>
    </div>
  );
}
