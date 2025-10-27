'use client';

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, X, FileText } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { parseDockerComposeToSchema, readFileAsText, validateDockerCompose } from '@/lib/dockerComposeUtils';

interface Block {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  properties?: any;
}

interface Connection {
  id: string;
  sourceId: string;
  targetId: string;
}

interface ImportModalProps {
  onClose: () => void;
  onImport: (blocks: Block[], connections: Connection[]) => void;
}

const ImportModal: React.FC<ImportModalProps> = ({ onClose, onImport }) => {
  const { t } = useLanguage();
  const [importFormat, setImportFormat] = useState<'docker' | 'json'>('docker');
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File) => {
    console.log('Selected file:', file.name, 'Format:', importFormat);

    try {
      const content = await readFileAsText(file);
      console.log('File content length:', content.length);
      console.log('File content preview:', content.substring(0, 200));

      if (importFormat === 'docker') {
        console.log('Validating Docker Compose...');
        const validation = validateDockerCompose(content);
        console.log('Validation result:', validation);

        if (!validation.valid) {
          alert(validation.error || t.export.invalidFormat);
          return;
        }

        console.log('Parsing Docker Compose to schema...');
        const schema = parseDockerComposeToSchema(content);
        console.log('Parsed schema:', schema);

const importedBlocks: Block[] = schema.blocks.map(block => ({
          id: block.id,
          type: block.type,
          x: block.x,
          y: block.y,
          width: block.width,
          height: block.height,
          text: block.name,
          properties: block.properties
        }));

        const importedConnections: Connection[] = schema.connections.map(conn => ({
          id: conn.id,
          sourceId: conn.source,
          targetId: conn.target
        }));

        console.log('Converted blocks:', importedBlocks);
        console.log('Converted connections:', importedConnections);

        onImport(importedBlocks, importedConnections);
        alert(t.export.importSuccess);
        onClose();
      } else {

        console.log('Parsing JSON...');
        try {
          const jsonData = JSON.parse(content);
          console.log('Parsed JSON:', jsonData);

          if (jsonData.blocks && jsonData.connections) {
            console.log('JSON validation passed');
            onImport(jsonData.blocks, jsonData.connections);
            alert(t.export.importSuccess);
            onClose();
          } else {
            console.log('JSON validation failed - missing blocks or connections');
            alert('JSON файл должен содержать поля "blocks" и "connections"');
          }
        } catch (jsonError) {
          console.error('JSON parse error:', jsonError);
          alert('Ошибка парсинга JSON файла');
        }
      }
    } catch (error) {
      console.error('Import error:', error);
      alert(t.export.importError);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    console.log('Dropped files:', files.map(f => f.name));

    const file = files.find(f => {
      const fileName = f.name.toLowerCase();
      if (importFormat === 'docker') {
        return fileName.endsWith('.yml') || fileName.endsWith('.yaml');
      } else {
        return fileName.endsWith('.json');
      }
    });

    if (file) {
      console.log('Selected file for import:', file.name);
      handleFileSelect(file);
    } else {
      const expectedExtensions = importFormat === 'docker' ? '.yml, .yaml' : '.json';
      alert(`Неподдерживаемый формат файла. Ожидаются файлы: ${expectedExtensions}`);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                {t.export.importDockerCompose}
              </CardTitle>
              <CardDescription>
                {t.export.importDescription}
              </CardDescription>
            </div>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-muted"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden flex flex-col space-y-4">
          {}
          <div className="flex gap-2 border-b">
            <button
              onClick={() => setImportFormat('docker')}
              className={`px-4 py-2 font-medium transition-colors ${
                importFormat === 'docker'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t.export.dockerCompose}
            </button>
            <button
              onClick={() => setImportFormat('json')}
              className={`px-4 py-2 font-medium transition-colors ${
                importFormat === 'json'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t.export.json}
            </button>
          </div>

          {}
          <div className="flex-1 overflow-auto">
            <div className="space-y-4">
              {}
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragOver
                    ? 'border-primary bg-primary/5'
                    : 'border-muted-foreground/25 hover:border-muted-foreground/50'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium mb-2">{t.export.dragDrop}</p>
                <p className="text-sm text-muted-foreground">{t.export.supportedFormats}</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={importFormat === 'docker' ? '.yml,.yaml' : '.json'}
                  onChange={handleFileInputChange}
                  className="hidden"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ImportModal;
