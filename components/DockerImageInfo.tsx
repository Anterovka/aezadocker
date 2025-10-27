"use client"

import React, { useState, useEffect } from 'react';
import { Package, Star, Download, Calendar, HardDrive, Tag, ExternalLink, Loader2, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

interface DockerImageInfo {
  name: string;
  namespace: string;
  description?: string;
  star_count?: number;
  pull_count?: number;
  last_updated?: string;
  is_official?: boolean;
  is_automated?: boolean;
  tags?: Array<{
    name: string;
    size: number;
    last_updated: string;
  }>;
  selectedTag?: string;
}

interface DockerImageInfoProps {
  imageName: string;
  onImageChange?: (imageName: string) => void;
  className?: string;
}

export default function DockerImageInfo({ imageName, onImageChange, className }: DockerImageInfoProps) {
  const [imageInfo, setImageInfo] = useState<DockerImageInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAllTags, setShowAllTags] = useState(false);

  useEffect(() => {
    if (imageName && imageName.includes('/')) {
      loadImageInfo(imageName);
    }
  }, [imageName]);

  const loadImageInfo = async (imageName: string) => {
    try {
      setLoading(true);
      setError(null);

const [imageNameWithoutTag, tag] = imageName.split(':');

let namespace: string;
      let name: string;

      if (!imageNameWithoutTag.includes('/')) {

        namespace = 'library';
        name = imageNameWithoutTag;
      } else {
        [namespace, name] = imageNameWithoutTag.split('/');
      }

      if (!namespace || !name) {
        throw new Error('Неверный формат имени образа');
      }

      console.log('Парсинг образа:', {
        imageName,
        namespace,
        name,
        tag,
        parsedName: imageNameWithoutTag,
        fullPath: `${namespace}/${name}:${tag || 'latest'}`
      });

const imageResponse = await fetch(`/api/docker-hub/image/${namespace}/${name}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (!imageResponse.ok) {
        const errorText = await imageResponse.text();
        console.error('Ошибка получения образа:', {
          namespace,
          name,
          tag,
          status: imageResponse.status,
          error: errorText
        });

if (imageResponse.status === 404) {
          throw new Error(`Образ ${imageName} не найден в Docker Hub. Возможно, образ недоступен или указан неверный путь.`);
        }

        throw new Error('Образ не найден в Docker Hub');
      }

      const imageData = await imageResponse.json();

const tagsResponse = await fetch(`/api/docker-hub/image/${namespace}/${name}/tags?pageSize=20`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
        },
      });

      let tags = [];
      if (tagsResponse.ok) {
        const tagsData = await tagsResponse.json();
        tags = tagsData.results || [];
      }

      setImageInfo({
        name: name,
        namespace: namespace,
        description: imageData.description,
        star_count: imageData.star_count,
        pull_count: imageData.pull_count,
        last_updated: imageData.last_updated,
        is_official: imageData.is_official,
        is_automated: imageData.is_automated,
        tags: tags.map((tagItem: any) => ({
          name: tagItem.name,
          size: tagItem.size,
          last_updated: tagItem.tag_last_pushed,
        })),

        selectedTag: tag || tags.find((tagItem: any) => tagItem.name === 'latest')?.name || tags[0]?.name || 'latest',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки информации об образе');
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes: number | undefined): string => {
    if (!bytes || bytes === 0) return 'N/A';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  const formatPullCount = (count: number): string => {
    if (count >= 1000000) {
      return (count / 1000000).toFixed(1) + 'M';
    } else if (count >= 1000) {
      return (count / 1000).toFixed(1) + 'K';
    }
    return count.toString();
  };

  const openDockerHub = () => {
    if (imageInfo) {
      window.open(`https://hub.docker.com/r/${imageInfo.namespace}/${imageInfo.name}`, '_blank');
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center space-x-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Загрузка информации об образе...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center space-x-2 text-destructive">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!imageInfo) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            <Package className="h-8 w-8 mx-auto mb-2" />
            <p>Выберите Docker образ для просмотра информации</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const displayedTags = showAllTags ? (imageInfo.tags || []) : (imageInfo.tags?.slice(0, 5) || []);

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-medium">
              {imageInfo.namespace}/{imageInfo.name}
            </CardTitle>
            <CardDescription className="mt-1">
              {imageInfo.description || 'Нет описания'}
            </CardDescription>
          </div>
          <div className="flex flex-col items-end space-y-1">
            <Badge variant={imageInfo.is_official ? "default" : "secondary"}>
              {imageInfo.is_official ? 'Официальный' : 'Сообщество'}
            </Badge>
            {imageInfo.is_automated && (
              <Badge variant="outline" className="text-xs">
                Автоматический
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-muted rounded-lg">
            <Star className="h-5 w-5 mx-auto mb-1" />
            <div className="text-lg font-bold">{imageInfo.star_count || 0}</div>
            <div className="text-xs text-muted-foreground">Звезды</div>
          </div>
          <div className="text-center p-3 bg-muted rounded-lg">
            <Download className="h-5 w-5 mx-auto mb-1" />
            <div className="text-lg font-bold">{formatPullCount(imageInfo.pull_count || 0)}</div>
            <div className="text-xs text-muted-foreground">Загрузки</div>
          </div>
        </div>

        {}
        {imageInfo.last_updated && (
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Обновлен: {formatDate(imageInfo.last_updated)}</span>
          </div>
        )}

        <Separator />

        {}
        {imageInfo.tags && imageInfo.tags.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium flex items-center space-x-2">
                <Tag className="h-4 w-4" />
                <span>Доступные теги ({imageInfo.tags.length})</span>
              </h4>
              {imageInfo.tags.length > 5 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAllTags(!showAllTags)}
                >
                  {showAllTags ? 'Скрыть' : 'Показать все'}
                </Button>
              )}
            </div>

            <div className="space-y-2">
              {displayedTags.map((tag, index) => {
                const isSelected = tag.name === imageInfo.selectedTag;
                const hasValidSize = tag.size && tag.size > 0;
                const baseClasses = "flex items-center justify-between p-2 rounded-md";
                const selectedClasses = "bg-primary/10 border border-primary";
                const unselectedClasses = "bg-muted";
                const className = isSelected ? baseClasses + " " + selectedClasses : baseClasses + " " + unselectedClasses;
                return (
                  <div
                    key={index}
                    className={className}
                  >
                    <div className="flex items-center space-x-2">
                      <Badge variant={isSelected ? "default" : "outline"} className="text-xs">
                        {tag.name}
                      </Badge>
                      {isSelected && (
                        <span className="text-xs text-primary font-medium">(выбран)</span>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {formatDate(tag.last_updated)}
                      </span>
                    </div>
                    {hasValidSize && (
                      <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                        <HardDrive className="h-3 w-3" />
                        <span>{formatSize(tag.size)}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {}
        <Button
          variant="outline"
          size="sm"
          onClick={openDockerHub}
          className="w-full"
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          Открыть в Docker Hub
        </Button>
      </CardContent>
    </Card>
  );
}
  