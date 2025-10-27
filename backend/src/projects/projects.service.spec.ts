import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { Project } from './entities/project.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let projectRepository: any;

  const mockProjectRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        {
          provide: getRepositoryToken(Project),
          useValue: mockProjectRepository,
        },
      ],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
    projectRepository = module.get(getRepositoryToken(Project));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('должен создать новый проект', async () => {
      const createProjectDto: CreateProjectDto = {
        name: 'Test Project',
        description: 'Test Description',
        schema: JSON.stringify({ blocks: [], connections: [] }),
      };
      const userId = 1;
      const mockProject = {
        id: 1,
        ...createProjectDto,
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockProjectRepository.create.mockReturnValue(mockProject);
      mockProjectRepository.save.mockResolvedValue(mockProject);

      const result = await service.create(userId, createProjectDto);

      expect(mockProjectRepository.create).toHaveBeenCalledWith({
        ...createProjectDto,
        userId,
      });
      expect(mockProjectRepository.save).toHaveBeenCalledWith(mockProject);
      expect(result).toEqual(mockProject);
    });
  });

  describe('findAll', () => {
    it('должен вернуть все проекты пользователя', async () => {
      const userId = 1;
      const mockProjects = [
        {
          id: 1,
          name: 'Project 1',
          userId,
          createdAt: new Date('2023-01-01'),
          updatedAt: new Date('2023-01-02'),
        },
        {
          id: 2,
          name: 'Project 2',
          userId,
          createdAt: new Date('2023-01-03'),
          updatedAt: new Date('2023-01-04'),
        },
      ];

      mockProjectRepository.find.mockResolvedValue(mockProjects);

      const result = await service.findAll(userId);

      expect(mockProjectRepository.find).toHaveBeenCalledWith({
        where: { userId },
        order: { updatedAt: 'DESC' },
      });
      expect(result).toEqual(mockProjects);
    });
  });

  describe('findOne', () => {
    it('должен вернуть проект если он принадлежит пользователю', async () => {
      const projectId = 1;
      const userId = 1;
      const mockProject = {
        id: projectId,
        name: 'Test Project',
        userId,
      };

      mockProjectRepository.findOne.mockResolvedValue(mockProject);

      const result = await service.findOne(projectId, userId);

      expect(mockProjectRepository.findOne).toHaveBeenCalledWith({
        where: { id: projectId, userId },
      });
      expect(result).toEqual(mockProject);
    });

    it('должен выбросить NotFoundException если проект не найден', async () => {
      const projectId = 1;
      const userId = 1;

      mockProjectRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(projectId, userId)).rejects.toThrow(
        new NotFoundException('Проект не найден')
      );
    });

    it('должен выбросить NotFoundException если проект принадлежит другому пользователю', async () => {
      const projectId = 1;
      const userId = 1;

      mockProjectRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(projectId, userId)).rejects.toThrow(
        new NotFoundException('Проект не найден')
      );
    });
  });

  describe('update', () => {
    it('должен обновить проект', async () => {
      const projectId = 1;
      const userId = 1;
      const updateProjectDto: UpdateProjectDto = {
        name: 'Updated Project',
        description: 'Updated Description',
      };
      const mockProject = {
        id: projectId,
        name: 'Original Project',
        description: 'Original Description',
        userId,
      };
      const updatedProject = {
        ...mockProject,
        ...updateProjectDto,
      };

      mockProjectRepository.findOne.mockResolvedValue(mockProject);
      mockProjectRepository.save.mockResolvedValue(updatedProject);

      const result = await service.update(projectId, userId, updateProjectDto);

      expect(mockProjectRepository.findOne).toHaveBeenCalledWith({
        where: { id: projectId, userId },
      });
      expect(mockProjectRepository.save).toHaveBeenCalledWith(updatedProject);
      expect(result).toEqual(updatedProject);
    });

    it('должен выбросить NotFoundException если проект не найден', async () => {
      const projectId = 1;
      const userId = 1;
      const updateProjectDto: UpdateProjectDto = {
        name: 'Updated Project',
      };

      mockProjectRepository.findOne.mockResolvedValue(null);

      await expect(service.update(projectId, userId, updateProjectDto)).rejects.toThrow(
        new NotFoundException('Проект не найден')
      );
    });
  });

  describe('remove', () => {
    it('должен удалить проект', async () => {
      const projectId = 1;
      const userId = 1;
      const mockProject = {
        id: projectId,
        name: 'Test Project',
        userId,
      };

      mockProjectRepository.findOne.mockResolvedValue(mockProject);
      mockProjectRepository.remove.mockResolvedValue(mockProject);

      const result = await service.remove(projectId, userId);

      expect(mockProjectRepository.findOne).toHaveBeenCalledWith({
        where: { id: projectId, userId },
      });
      expect(mockProjectRepository.remove).toHaveBeenCalledWith(mockProject);
      expect(result).toEqual({ message: 'Проект успешно удален' });
    });

    it('должен выбросить NotFoundException если проект не найден', async () => {
      const projectId = 1;
      const userId = 1;

      mockProjectRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(projectId, userId)).rejects.toThrow(
        new NotFoundException('Проект не найден')
      );
    });
  });
});
