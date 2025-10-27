'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Search,
  Download,
  Star,
  Calendar,
  HardDrive,
  ExternalLink,
  Loader2,
  CheckCircle,
  AlertCircle,
  Package,
  Tag
} from 'lucide-react';
import {
  searchDockerHubImages,
  getDockerHubTags,
  formatImageSize,
  formatPullCount,
  getPopularImages,
  getOfficialImages,
  RECOMMENDED_IMAGES,
  DockerHubImage,
  DockerHubTag
} from '@/lib/dockerHubUtils';

interface ImageSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (imageName: string, tag?: string) => void;
  currentImage?: string;
}

const ImageSearchModal: React.FC<ImageSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectImage,
  currentImage
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<DockerHubImage[]>([]);
  const [popularImages, setPopularImages] = useState<DockerHubImage[]>([]);
  const [officialImages, setOfficialImages] = useState<DockerHubImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<DockerHubImage | null>(null);
  const [imageTags, setImageTags] = useState<DockerHubTag[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingTags, setIsLoadingTags] = useState(false);
  const [activeTab, setActiveTab] = useState<'search' | 'popular' | 'official' | 'recommended'>('search');

useEffect(() => {
    if (isOpen) {
      loadPopularImages();
      loadOfficialImages();
    }
  }, [isOpen]);

  const loadPopularImages = async () => {
    try {
      const images = await getPopularImages();
      setPopularImages(images || []);
    } catch (error) {
      console.error('Ошибка загрузки популярных образов:', error);
      setPopularImages([]);
    }
  };

  const loadOfficialImages = async () => {
    try {
      console.log('Загрузка официальных образов...');
      const images = await getOfficialImages();
      console.log('Официальные образы получены:', images?.length || 0);
      setOfficialImages(images || []);
    } catch (error) {
      console.error('Ошибка загрузки официальных образов:', error);
      setOfficialImages([]);
    }
  };

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    console.log('Выполнение поиска:', query);
    setIsLoading(true);
    try {
      const results = await searchDockerHubImages(query);
      console.log('Результаты поиска:', results?.results?.length || 0);
      setSearchResults(results?.results || []);
    } catch (error) {
      console.error('Ошибка поиска:', error);
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleImageSelect = async (image: DockerHubImage) => {
    setSelectedImage(image);
    setIsLoadingTags(true);

    try {
      const tags = await getDockerHubTags(image.namespace, image.name);
      setImageTags(tags.results.slice(0, 10));
    } catch (error) {
      console.error('Ошибка загрузки тегов:', error);
      setImageTags([]);
    } finally {
      setIsLoadingTags(false);
    }
  };

  const handleTagSelect = (tag: DockerHubTag) => {
    const imageName = selectedImage ?
      `${selectedImage.namespace}/${selectedImage.name}` :
      '';
    onSelectImage(imageName, tag.name);
    onClose();
  };

  const handleRecommendedSelect = (imageName: string) => {
    onSelectImage(imageName);
    onClose();
  };

  const getImageDisplayName = (image: DockerHubImage) => {
    return image.namespace === 'library' ? image.name : `${image.namespace}/${image.name}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Поиск образов Docker Hub
              </CardTitle>
              <CardDescription>
                Найдите и выберите образ для вашего контейнера
              </CardDescription>
            </div>
            <Button variant="outline" onClick={onClose}>
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-hidden flex flex-col space-y-4">
          {}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Поиск образов (например: nginx, postgres, node)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch(searchQuery);
                  }
                }}
                className="pl-10"
              />
            </div>
            <Button
              onClick={() => handleSearch(searchQuery)}
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </Button>
          </div>

          {}
          <div className="flex gap-2 border-b">
            <button
              onClick={() => setActiveTab('search')}
              className={`px-4 py-2 font-medium transition-colors ${
                activeTab === 'search'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Поиск
            </button>
            <button
              onClick={() => setActiveTab('popular')}
              className={`px-4 py-2 font-medium transition-colors ${
                activeTab === 'popular'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Популярные
            </button>
            <button
              onClick={() => setActiveTab('official')}
              className={`px-4 py-2 font-medium transition-colors ${
                activeTab === 'official'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Официальные
            </button>
            <button
              onClick={() => setActiveTab('recommended')}
              className={`px-4 py-2 font-medium transition-colors ${
                activeTab === 'recommended'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Рекомендуемые
            </button>
          </div>

          {}
          <div className="flex-1 overflow-auto">
            {activeTab === 'search' && (
              <div className="space-y-2">
                {isLoading && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Loader2 className="w-8 h-8 mx-auto mb-2 animate-spin" />
                    <p>Поиск образов...</p>
                  </div>
                )}
                {!searchQuery && !isLoading && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Search className="w-8 h-8 mx-auto mb-2" />
                    <p>Введите название образа для поиска</p>
                  </div>
                )}
                {(!searchResults || searchResults.length === 0) && !isLoading && searchQuery && (
                  <div className="text-center py-8 text-muted-foreground">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                    <p>Образы не найдены</p>
                  </div>
                )}
                {searchResults && searchResults.map((image) => (
                  <Card key={`${image.namespace}/${image.name}`} className="cursor-pointer hover:bg-muted/50">
                    <CardContent className="p-4" onClick={() => handleImageSelect(image)}>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{getImageDisplayName(image)}</h3>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {image.description || 'Описание отсутствует'}
                          </p>
                          <div className="flex gap-2 mt-2">
                            <Badge variant="secondary" className="text-xs">
                              <Star className="w-3 h-3 mr-1" />
                              {formatPullCount(image.star_count)}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              <Download className="w-3 h-3 mr-1" />
                              {formatPullCount(image.pull_count)}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              <Calendar className="w-3 h-3 mr-1" />
                              {formatDate(image.last_updated)}
                            </Badge>
                          </div>
                        </div>
                        <div className="ml-4">
                          {image.is_private && (
                            <Badge variant="destructive" className="text-xs">Private</Badge>
                          )}
                          {image.namespace === 'library' && (
                            <Badge variant="default" className="text-xs">Official</Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {activeTab === 'popular' && (
              <div className="space-y-2">
                {popularImages && popularImages.map((image) => (
                  <Card key={`${image.namespace}/${image.name}`} className="cursor-pointer hover:bg-muted/50">
                    <CardContent className="p-4" onClick={() => handleImageSelect(image)}>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{getImageDisplayName(image)}</h3>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {image.description || 'Описание отсутствует'}
                          </p>
                          <div className="flex gap-2 mt-2">
                            <Badge variant="secondary" className="text-xs">
                              <Star className="w-3 h-3 mr-1" />
                              {formatPullCount(image.star_count)}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              <Download className="w-3 h-3 mr-1" />
                              {formatPullCount(image.pull_count)}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {activeTab === 'official' && (
              <div className="space-y-2">
                {(!officialImages || officialImages.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="w-8 h-8 mx-auto mb-2" />
                    <p>Официальные образы не найдены</p>
                    <p className="text-xs mt-1">Возможно, требуется обновление данных</p>
                  </div>
                )}
                {officialImages && officialImages.map((image) => (
                  <Card key={`${image.namespace}/${image.name}`} className="cursor-pointer hover:bg-muted/50">
                    <CardContent className="p-4" onClick={() => handleImageSelect(image)}>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{getImageDisplayName(image)}</h3>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {image.description || 'Описание отсутствует'}
                          </p>
                          <div className="flex gap-2 mt-2">
                            <Badge variant="secondary" className="text-xs">
                              <Star className="w-3 h-3 mr-1" />
                              {formatPullCount(image.star_count)}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              <Download className="w-3 h-3 mr-1" />
                              {formatPullCount(image.pull_count)}
                            </Badge>
                          </div>
                        </div>
                        <div className="ml-4">
                          <Badge variant="default" className="text-xs">Official</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {activeTab === 'recommended' && (
              <div className="space-y-4">
                {Object.entries(RECOMMENDED_IMAGES).map(([category, images]) => (
                  <div key={category}>
                    <h3 className="font-semibold text-lg mb-2 capitalize">{category}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {images.map((image) => (
                        <Card key={image.name} className="cursor-pointer hover:bg-muted/50">
                          <CardContent className="p-3" onClick={() => handleRecommendedSelect(image.name)}>
                            <div className="flex justify-between items-center">
                              <div>
                                <h4 className="font-medium">{image.name}</h4>
                                <p className="text-sm text-muted-foreground">{image.description}</p>
                              </div>
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {}
          {selectedImage && (
            <div className="border-t pt-4">
              <h3 className="font-semibold mb-2">Теги для {getImageDisplayName(selectedImage)}</h3>
              <div className="max-h-40 overflow-auto">
                {isLoadingTags ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Загрузка тегов...
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {imageTags && imageTags.map((tag) => (
                      <Button
                        key={tag.name}
                        variant="outline"
                        size="sm"
                        onClick={() => handleTagSelect(tag)}
                        className="justify-start"
                      >
                        <Tag className="w-3 h-3 mr-2" />
                        {tag.name}
                        {tag.size && (
                          <Badge variant="secondary" className="ml-2 text-xs">
                            {formatImageSize(tag.size)}
                          </Badge>
                        )}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ImageSearchModal;
