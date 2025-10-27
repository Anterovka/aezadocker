import { DockerHubService } from './docker-hub.service';

describe('DockerHubService', () => {
  let service: DockerHubService;

  beforeEach(() => {
    service = new DockerHubService();
  });

  describe('searchImages', () => {
    it('should search for images successfully', async () => {
      const result = await service.searchImages('nginx', 1, 10);

      expect(result).toBeDefined();
      expect(result.results).toBeInstanceOf(Array);
      expect(result.count).toBeGreaterThan(0);
    });

    it('should handle empty query', async () => {
      const result = await service.searchImages('', 1, 10);

      expect(result).toBeDefined();
      expect(result.results).toBeInstanceOf(Array);
    });
  });

  describe('getImageDetails', () => {
    it('should get image details for nginx', async () => {
      const result = await service.getImageDetails('library', 'nginx');

      expect(result).toBeDefined();
      expect(result.name).toBe('nginx');
      expect(result.namespace).toBe('library');
    });
  });

  describe('getImageTags', () => {
    it('should get tags for nginx image', async () => {
      const result = await service.getImageTags('library', 'nginx', 1, 10);

      expect(result).toBeDefined();
      expect(result.results).toBeInstanceOf(Array);
      expect(result.results.length).toBeGreaterThan(0);
    });
  });

  describe('formatImageSize', () => {
    it('should format bytes correctly', () => {
      expect(service.formatImageSize(0)).toBe('0 B');
      expect(service.formatImageSize(1024)).toBe('1 KB');
      expect(service.formatImageSize(1048576)).toBe('1 MB');
      expect(service.formatImageSize(1073741824)).toBe('1 GB');
    });
  });

  describe('getImageSize', () => {
    it('should get size for nginx:latest', async () => {
      const result = await service.getImageSize('library', 'nginx', 'latest');

      expect(result).toBeDefined();
      expect(result.size).toBeGreaterThan(0);
      expect(result.formattedSize).toMatch(/^\d+(\.\d+)?\s+(B|KB|MB|GB|TB)$/);
    });
  });
});
