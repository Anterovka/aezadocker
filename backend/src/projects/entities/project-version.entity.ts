import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Project } from './project.entity';

@Entity('project_versions')
export class ProjectVersion {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  projectId!: number;

  @Column()
  version!: number;

  @Column('text')
  schema!: string; // JSON схема проекта

  @Column('text', { nullable: true })
  description!: string; // Описание изменений

  @Column('text', { nullable: true })
  changes!: string; // JSON с описанием изменений

  @Column({ nullable: true })
  createdBy!: string; // Кто создал версию

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => Project, project => project.versions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'projectId' })
  project!: Project;
}
