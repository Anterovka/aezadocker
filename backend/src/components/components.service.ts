import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Component } from './entities/component.entity';
import { CreateComponentDto } from './dto/create-component.dto';
import { UpdateComponentDto } from './dto/update-component.dto';

@Injectable()
export class ComponentsService {
  constructor(
    @InjectRepository(Component)
    private componentsRepository: Repository<Component>,
  ) {}

  async create(createComponentDto: CreateComponentDto, userId: number): Promise<Component> {
    console.log('Creating component:', { createComponentDto, userId });

    const component = this.componentsRepository.create({
      ...createComponentDto,
      userId,
      isApproved: true,
    });
    console.log('Component created:', component);
    return this.componentsRepository.save(component);
  }

  async findAll(userId: number): Promise<Component[]> {
    return this.componentsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number, userId: number): Promise<Component> {
    const component = await this.componentsRepository.findOne({
      where: { id, userId },
    });

    if (!component) {
      throw new NotFoundException('Компонент не найден');
    }

    return component;
  }

  async update(id: number, updateComponentDto: UpdateComponentDto, userId: number): Promise<Component> {
    const component = await this.findOne(id, userId);

    Object.assign(component, updateComponentDto);
    return this.componentsRepository.save(component);
  }

  async remove(id: number, userId: number): Promise<void> {
    const component = await this.findOne(id, userId);
    await this.componentsRepository.remove(component);
  }

async findAllForAdmin(): Promise<Component[]> {
    return this.componentsRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

async approveComponent(id: number): Promise<Component> {
    const component = await this.componentsRepository.findOne({ where: { id } });
    if (!component) {
      throw new NotFoundException('Компонент не найден');
    }

    component.isApproved = true;
    return this.componentsRepository.save(component);
  }

async rejectComponent(id: number): Promise<void> {
    const component = await this.componentsRepository.findOne({ where: { id } });
    if (!component) {
      throw new NotFoundException('Компонент не найден');
    }

    await this.componentsRepository.remove(component);
  }
}