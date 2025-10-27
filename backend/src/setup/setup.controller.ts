import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { User } from '../auth/entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Controller('setup')
export class SetupController {
  constructor(
    private readonly authService: AuthService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  @Post('create-admin')
  async createAdmin(@Body() body: { password: string }) {
    const { password } = body;

const existingAdmin = await this.userRepository.findOne({
      where: [
        { username: 'admin' },
        { email: 'admin@aeza.com' }
      ]
    });

    if (existingAdmin) {
      return { message: 'Администратор уже существует!' };
    }

const hashedPassword = await bcrypt.hash(password, 10);

const admin = this.userRepository.create({
      username: 'admin',
      email: 'admin@aeza.com',
      password: hashedPassword,
      isActive: true,
      createdAt: new Date(),
    });

    await this.userRepository.save(admin);

    return {
      message: 'Администратор создан успешно!',
      username: 'admin',
      email: 'admin@aeza.com'
    };
  }

  @Post('delete-admin')
  async deleteAdmin() {
    const deleted = await this.userRepository.delete([
      { username: 'admin' },
      { email: 'admin@aeza.com' }
    ]);
    console.log('Deleted admin users:', deleted);
    return { message: 'Администраторы удалены', deleted };
  }
}
