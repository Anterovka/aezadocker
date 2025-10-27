'use client';

import React from 'react';
import { ComponentManager } from '@/components/ComponentManager';

export default function ComponentsPage() {
  return (
    <div className="min-h-screen bg-background mobile-p-4">
      <div className="max-w-7xl mx-auto">
        <ComponentManager />
      </div>
    </div>
  );
}
