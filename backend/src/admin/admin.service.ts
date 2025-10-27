import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../auth/entities/user.entity';
import { Component } from '../components/entities/component.entity';
import { Project } from '../projects/entities/project.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Component)
    private componentsRepository: Repository<Component>,
    @InjectRepository(Project)
    private projectsRepository: Repository<Project>,
  ) {}

  async getStats() {
    const [totalUsers, totalComponents, totalProjects] = await Promise.all([
      this.usersRepository.count(),
      this.componentsRepository.count(),
      this.projectsRepository.count(),
    ]);

const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const activeUsers = await this.usersRepository
      .createQueryBuilder('user')
      .where('user.lastLogin >= :sevenDaysAgo', { sevenDaysAgo })
      .getCount();

    return {
      totalUsers,
      totalComponents,
      totalProjects,
      activeUsers,
    };
  }

  async getUsers() {
    return this.usersRepository.find({
      relations: ['components', 'projects'],
      select: {
        id: true,
        username: true,
        email: true,
        createdAt: true,
        lastLogin: true,
        isActive: true,
      },
    });
  }

  async getComponents() {
    return this.componentsRepository.find({
      relations: ['user'],
      select: {
        id: true,
        name: true,
        description: true,
        category: true,
        createdAt: true,
        user: {
          id: true,
          username: true,
        },
      },
    });
  }

  async activateUser(userId: number) {
    await this.usersRepository.update(userId, { isActive: true });
    return { message: 'User activated successfully' };
  }

  async deactivateUser(userId: number) {
    await this.usersRepository.update(userId, { isActive: false });
    return { message: 'User deactivated successfully' };
  }

  async deleteUser(userId: number) {

    await this.componentsRepository.delete({ userId });
    await this.projectsRepository.delete({ userId });

await this.usersRepository.delete(userId);
    return { message: 'User deleted successfully' };
  }

  async deleteComponent(componentId: number) {
    await this.componentsRepository.delete(componentId);
    return { message: 'Component deleted successfully' };
  }
}
