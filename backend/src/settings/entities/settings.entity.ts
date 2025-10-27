import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('system_settings')
export class SystemSettings {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ default: true })
  userRegistration!: boolean;

  @Column({ default: 'automatic' })
  componentModeration!: string;

  @Column({ default: true })
  systemNotifications!: boolean;

  @Column({ default: false })
  maintenanceMode!: boolean;
}