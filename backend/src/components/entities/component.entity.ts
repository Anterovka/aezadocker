import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../auth/entities/user.entity';

@Entity('components')
export class Component {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string;

  @Column({ default: 'Component' })
  icon!: string;

  @Column({ default: 'custom' })
  category!: string;

  @Column({ type: 'json', nullable: true })
  tags!: string[];

  @Column({ type: 'json' })
  blocks!: any[];

  @Column({ type: 'json' })
  connections!: any[];

  @Column({ default: true })
  isApproved!: boolean;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt!: Date;

  @ManyToOne(() => User, user => user.components, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column()
  userId!: number;
}