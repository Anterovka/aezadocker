'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';

interface PreloaderProps {
  isLoading: boolean;
}

const Preloader: React.FC<PreloaderProps> = ({ isLoading }) => {
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-6">
        {}
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl"></div>
          <div className="relative animate-bounce">
            <Image
              src="/logo.png"
              alt="AEZA Logo"
              width={80}
              height={80}
              priority
            />
          </div>
        </div>

        {}
        <div className="relative">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
          <div className="absolute inset-0 w-12 h-12 border-4 border-primary/20 rounded-full"></div>
        </div>

        {}
        <div className="text-center animate-fade-in">
          <h2 className="text-2xl font-semibold text-foreground mb-2">аéза archiéct</h2>
          <p className="text-sm text-muted-foreground">Загрузка...</p>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default Preloader;
