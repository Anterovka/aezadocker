import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectVersion } from './entities/project-version.entity';
import { Project } from './entities/project.entity';
import { CreateProjectVersionDto, CompareVersionsDto, RestoreVersionDto } from './dto/project-version.dto';

export interface VersionDiff {
  added: any[];
  removed: any[];
  modified: any[];
  unchanged: any[];
}

export interface BlockDiff {
  id: string;
  type: 'added' | 'removed' | 'modified' | 'unchanged';
  oldValue?: any;
  newValue?: any;
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
}

export interface ConnectionDiff {
  id: string;
  type: 'added' | 'removed' | 'modified' | 'unchanged';
  oldValue?: any;
  newValue?: any;
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
}

@Injectable()
export class ProjectVersionsService {
  constructor(
    @InjectRepository(ProjectVersion)
    private versionRepository: Repository<ProjectVersion>,
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
  ) {}

  async createVersion(userId: number, createVersionDto: CreateProjectVersionDto) {
    // Проверяем права доступа к проекту
    const project = await this.projectRepository.findOne({
      where: { id: createVersionDto.projectId, userId },
    });

    if (!project) {
      throw new NotFoundException('Проект не найден');
    }

    // Получаем последнюю версию
    const lastVersion = await this.versionRepository.findOne({
      where: { projectId: createVersionDto.projectId },
      order: { version: 'DESC' },
    });

    const newVersionNumber = lastVersion ? lastVersion.version + 1 : 1;

    // Создаем новую версию
    const version = this.versionRepository.create({
      ...createVersionDto,
      version: newVersionNumber,
      createdBy: createVersionDto.createdBy || 'user',
    });

    return await this.versionRepository.save(version);
  }

  async getProjectVersions(userId: number, projectId: number) {
    // Проверяем права доступа
    const project = await this.projectRepository.findOne({
      where: { id: projectId, userId },
    });

    if (!project) {
      throw new NotFoundException('Проект не найден');
    }

    return await this.versionRepository.find({
      where: { projectId },
      order: { version: 'DESC' },
    });
  }

  async getVersion(userId: number, projectId: number, version: number) {
    // Проверяем права доступа
    const project = await this.projectRepository.findOne({
      where: { id: projectId, userId },
    });

    if (!project) {
      throw new NotFoundException('Проект не найден');
    }

    const versionData = await this.versionRepository.findOne({
      where: { projectId, version },
    });

    if (!versionData) {
      throw new NotFoundException('Версия не найдена');
    }

    return versionData;
  }

  async compareVersions(userId: number, compareDto: CompareVersionsDto): Promise<{
    version1: ProjectVersion;
    version2: ProjectVersion;
    diff: VersionDiff;
    blockDiffs: BlockDiff[];
    connectionDiffs: ConnectionDiff[];
  }> {
    // Проверяем права доступа
    const project = await this.projectRepository.findOne({
      where: { id: compareDto.projectId, userId },
    });

    if (!project) {
      throw new NotFoundException('Проект не найден');
    }

    // Получаем обе версии
    const [version1, version2] = await Promise.all([
      this.versionRepository.findOne({
        where: { projectId: compareDto.projectId, version: compareDto.version1 },
      }),
      this.versionRepository.findOne({
        where: { projectId: compareDto.projectId, version: compareDto.version2 },
      }),
    ]);

    if (!version1 || !version2) {
      throw new NotFoundException('Одна или обе версии не найдены');
    }

    // Парсим схемы
    const schema1 = JSON.parse(version1.schema);
    const schema2 = JSON.parse(version2.schema);

    // Сравниваем схемы
    const diff = this.compareSchemas(schema1, schema2);
    const blockDiffs = this.compareBlocks(schema1.blocks || [], schema2.blocks || []);
    const connectionDiffs = this.compareConnections(schema1.connections || [], schema2.connections || []);

    return {
      version1,
      version2,
      diff,
      blockDiffs,
      connectionDiffs,
    };
  }

  async restoreVersion(userId: number, restoreDto: RestoreVersionDto) {
    // Проверяем права доступа
    const project = await this.projectRepository.findOne({
      where: { id: restoreDto.projectId, userId },
    });

    if (!project) {
      throw new NotFoundException('Проект не найден');
    }

    // Получаем версию для восстановления
    const version = await this.versionRepository.findOne({
      where: { projectId: restoreDto.projectId, version: restoreDto.version },
    });

    if (!version) {
      throw new NotFoundException('Версия не найдена');
    }

    // Обновляем проект
    project.schema = version.schema;
    project.updatedAt = new Date();

    await this.projectRepository.save(project);

    return { message: 'Версия успешно восстановлена', restoredVersion: version.version };
  }

  private compareSchemas(schema1: any, schema2: any): VersionDiff {
    return {
      added: [],
      removed: [],
      modified: [],
      unchanged: [],
    };
  }

  private compareBlocks(blocks1: any[], blocks2: any[]): BlockDiff[] {
    const diffs: BlockDiff[] = [];
    const blocks1Map = new Map(blocks1.map(block => [block.id, block]));
    const blocks2Map = new Map(blocks2.map(block => [block.id, block]));

    // Находим добавленные блоки
    for (const block of blocks2) {
      if (!blocks1Map.has(block.id)) {
        diffs.push({
          id: block.id,
          type: 'added',
          newValue: block,
        });
      }
    }

    // Находим удаленные блоки
    for (const block of blocks1) {
      if (!blocks2Map.has(block.id)) {
        diffs.push({
          id: block.id,
          type: 'removed',
          oldValue: block,
        });
      }
    }

    // Находим измененные блоки
    for (const block of blocks2) {
      if (blocks1Map.has(block.id)) {
        const oldBlock = blocks1Map.get(block.id);
        const changes = this.getObjectChanges(oldBlock, block);
        
        if (changes.length > 0) {
          diffs.push({
            id: block.id,
            type: 'modified',
            oldValue: oldBlock,
            newValue: block,
            changes,
          });
        } else {
          diffs.push({
            id: block.id,
            type: 'unchanged',
            oldValue: oldBlock,
            newValue: block,
          });
        }
      }
    }

    return diffs;
  }

  private compareConnections(connections1: any[], connections2: any[]): ConnectionDiff[] {
    const diffs: ConnectionDiff[] = [];
    const connections1Map = new Map(connections1.map(conn => [conn.id, conn]));
    const connections2Map = new Map(connections2.map(conn => [conn.id, conn]));

    // Находим добавленные соединения
    for (const connection of connections2) {
      if (!connections1Map.has(connection.id)) {
        diffs.push({
          id: connection.id,
          type: 'added',
          newValue: connection,
        });
      }
    }

    // Находим удаленные соединения
    for (const connection of connections1) {
      if (!connections2Map.has(connection.id)) {
        diffs.push({
          id: connection.id,
          type: 'removed',
          oldValue: connection,
        });
      }
    }

    // Находим измененные соединения
    for (const connection of connections2) {
      if (connections1Map.has(connection.id)) {
        const oldConnection = connections1Map.get(connection.id);
        const changes = this.getObjectChanges(oldConnection, connection);
        
        if (changes.length > 0) {
          diffs.push({
            id: connection.id,
            type: 'modified',
            oldValue: oldConnection,
            newValue: connection,
            changes,
          });
        } else {
          diffs.push({
            id: connection.id,
            type: 'unchanged',
            oldValue: oldConnection,
            newValue: connection,
          });
        }
      }
    }

    return diffs;
  }

  private getObjectChanges(oldObj: any, newObj: any): { field: string; oldValue: any; newValue: any }[] {
    const changes: { field: string; oldValue: any; newValue: any }[] = [];
    
    const allKeys = new Set([...Object.keys(oldObj || {}), ...Object.keys(newObj || {})]);
    
    for (const key of allKeys) {
      const oldValue = oldObj?.[key];
      const newValue = newObj?.[key];
      
      if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
        changes.push({
          field: key,
          oldValue,
          newValue,
        });
      }
    }
    
    return changes;
  }
}
