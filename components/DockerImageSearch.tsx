"use client"

import React, { useState, useEffect, useCallback } from 'react';
import { Search, Package, Star, Download, Calendar, HardDrive, Tag, Loader2, AlertCircle, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { getAuthToken } from '@/lib/auth';

interface DockerHubImage {
  name: string;
  namespace: string;
  repository_type: string;
  status: number;
  description: string;
  is_private: boolean;
  is_automated: boolean;
  is_official: boolean;
  can_edit: boolean;
  star_count: number;
  pull_count: number;
  last_updated: string;
  date_registered: string;
  collaborator_count: number;
  affiliation: string;
  hub_user: string;
  has_starred: boolean;
  full_description: string;
  permissions: {
    read: boolean;
    write: boolean;
    admin: boolean;
  };
  media_types: string[];
  content_types: string[];
  categories: string[];
}

interface DockerHubTag {
  layer: string;
  name: string;
  tag_last_pushed: string;
  tag_last_pulled: string;
  image_id: string;
  size: number;
  architecture: string;
  os: string;
  os_version?: string;
  os_features?: string[];
  variant?: string;
  features?: string[];
}

interface DockerHubSearchResult {
  count: number;
  next?: string;
  previous?: string;
  results: DockerHubImage[];
}

interface DockerImageSearchProps {
  onImageSelect: (image: DockerHubImage, tag?: string) => void;
  onClose: () => void;
}

export default function DockerImageSearch({ onImageSelect, onClose }: DockerImageSearchProps) {
  const { isAuth } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<DockerHubSearchResult | null>(null);
  const [popularImages, setPopularImages] = useState<DockerHubSearchResult | null>(null);
  const [selectedImage, setSelectedImage] = useState<DockerHubImage | null>(null);
  const [imageTags, setImageTags] = useState<DockerHubTag[]>([]);
  const [selectedTag, setSelectedTag] = useState<string>('latest');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('search');

useEffect(() => {
    loadPopularImages();
  }, []);

  const loadPopularImages = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/docker-hub/popular?pageSize=20', {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Не удалось загрузить популярные образы');
      }

      const data = await response.json();
      setPopularImages(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  };

  const searchImages = async (query: string) => {
    if (!query.trim()) {
      setSearchResults(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/docker-hub/search?q=${encodeURIComponent(query)}&pageSize=20`, {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Не удалось выполнить поиск');
      }

      const data = await response.json();
      setSearchResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка поиска');
    } finally {
      setLoading(false);
    }
  };

  const loadImageTags = async (image: DockerHubImage) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/docker-hub/image/${image.namespace}/${image.name}/tags?pageSize=50`, {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Не удалось загрузить теги образа');
      }

      const data = await response.json();
      setImageTags(data.results || []);
      setSelectedImage(image);

const latestTag = data.results?.find((tag: DockerHubTag) => tag.name === 'latest');
      setSelectedTag(latestTag ? 'latest' : (data.results?.[0]?.name || 'latest'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки тегов');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
      searchImages(query);
    },
    []
  );

  const handleImageSelect = () => {
    if (selectedImage) {
      onImageSelect(selectedImage, selectedTag);
      onClose();
    }
  };

  const formatSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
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

  const ImageCard = ({ image }: { image: DockerHubImage }) => (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => loadImageTags(image)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-medium">
              {image.namespace}/{image.name}
            </CardTitle>
            <CardDescription className="mt-1 line-clamp-2">
              {image.description || 'Нет описания'}
            </CardDescription>
          </div>
          <div className="flex flex-col items-end space-y-1">
            <Badge variant={image.is_official ? "default" : "secondary"}>
              {image.is_official ? 'Официальный' : 'Сообщество'}
            </Badge>
            {image.is_automated && (
              <Badge variant="outline" className="text-xs">
                Автоматический
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <Star className="h-4 w-4" />
              <span>{image.star_count}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Download className="h-4 w-4" />
              <span>{formatPullCount(image.pull_count)}</span>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(image.last_updated)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const TagCard = ({ tag }: { tag: DockerHubTag }) => (
    <Card
      className={`cursor-pointer transition-all ${
        selectedTag === tag.name
          ? 'ring-2 ring-primary shadow-md'
          : 'hover:shadow-sm'
      }`}
      onClick={() => setSelectedTag(tag.name)}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Tag className="h-4 w-4" />
            <span className="font-medium">{tag.name}</span>
          </div>
          <div className="text-sm text-muted-foreground">
            {formatSize(tag.size)}
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>{tag.architecture}</span>
          <span>{tag.os}</span>
        </div>
        <div className="mt-1 text-xs text-muted-foreground">
          Обновлен: {formatDate(tag.tag_last_pushed)}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold">Поиск Docker образов</h2>
          <Button variant="ghost" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="search">Поиск</TabsTrigger>
              <TabsTrigger value="popular">Популярные</TabsTrigger>
              <TabsTrigger value="details" disabled={!selectedImage}>
                Детали
              </TabsTrigger>
            </TabsList>

            <TabsContent value="search" className="mt-6">
              <div className="space-y-4">
                <div className="flex space-x-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Поиск образов Docker Hub..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                      className="pl-10"
                    />
                  </div>
                  <Button onClick={() => handleSearch(searchQuery)} disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Поиск'}
                  </Button>
                </div>

                {error && (
                  <div className="flex items-center space-x-2 text-destructive bg-destructive/10 p-3 rounded-md">
                    <AlertCircle className="h-4 w-4" />
                    <span>{error}</span>
                  </div>
                )}

                {searchResults && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">
                      Результаты поиска ({searchResults.count})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                      {searchResults.results.map((image, index) => (
                        <ImageCard key={`${image.namespace}-${image.name}-${index}`} image={image} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="popular" className="mt-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Популярные образы</h3>
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : popularImages ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                    {popularImages.results.map((image, index) => (
                      <ImageCard key={`popular-${image.namespace}-${image.name}-${index}`} image={image} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Не удалось загрузить популярные образы
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="details" className="mt-6">
              {selectedImage && (
                <div className="space-y-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-semibold">
                        {selectedImage.namespace}/{selectedImage.name}
                      </h3>
                      <p className="text-muted-foreground mt-1">
                        {selectedImage.description}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Badge variant={selectedImage.is_official ? "default" : "secondary"}>
                        {selectedImage.is_official ? 'Официальный' : 'Сообщество'}
                      </Badge>
                      {selectedImage.is_automated && (
                        <Badge variant="outline">Автоматический</Badge>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <Star className="h-6 w-6 mx-auto mb-2" />
                      <div className="text-2xl font-bold">{selectedImage.star_count}</div>
                      <div className="text-sm text-muted-foreground">Звезды</div>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <Download className="h-6 w-6 mx-auto mb-2" />
                      <div className="text-2xl font-bold">{formatPullCount(selectedImage.pull_count)}</div>
                      <div className="text-sm text-muted-foreground">Загрузки</div>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <Calendar className="h-6 w-6 mx-auto mb-2" />
                      <div className="text-sm font-bold">{formatDate(selectedImage.last_updated)}</div>
                      <div className="text-sm text-muted-foreground">Обновлен</div>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <Package className="h-6 w-6 mx-auto mb-2" />
                      <div className="text-sm font-bold">{imageTags.length}</div>
                      <div className="text-sm text-muted-foreground">Тегов</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-lg font-semibold mb-4">Выберите тег</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-64 overflow-y-auto">
                      {imageTags.map((tag, index) => (
                        <TagCard key={`${tag.name}-${index}`} tag={tag} />
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={onClose}>
                      Отмена
                    </Button>
                    <Button onClick={handleImageSelect} disabled={!selectedTag}>
                      Выбрать образ
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
