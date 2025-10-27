import { Injectable, UnauthorizedException, ConflictException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { SettingsService } from '../settings/settings.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private settingsService: SettingsService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, username, password } = registerDto;

const userRegistration = await this.settingsService.getSetting('userRegistration');
    if (userRegistration === false) {
      throw new ForbiddenException('Регистрация новых пользователей временно отключена');
    }

const existingUser = await this.userRepository.findOne({
      where: [{ email }, { username }],
    });

    if (existingUser) {
      throw new ConflictException('Пользователь с таким email или username уже существует');
    }

const hashedPassword = await bcrypt.hash(password, 10);

const user = this.userRepository.create({
      email,
      username,
      password: hashedPassword,
      isActive: true,
      createdAt: new Date(),
    });

    await this.userRepository.save(user);

const payload = { sub: user.id, email: user.email, username: user.username };
    const access_token = this.jwtService.sign(payload);

    return {
      access_token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

const maintenanceMode = await this.settingsService.getSetting('maintenanceMode');

const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

if (maintenanceMode === true) {
      const isAdmin = user.username === 'admin' || user.email === 'admin@aeza.com';
      if (!isAdmin) {
        throw new ForbiddenException('Система находится в режиме обслуживания. Доступ только для администраторов');
      }
    }

await this.userRepository.update(user.id, { lastLogin: new Date() });

const payload = { sub: user.id, email: user.email, username: user.username };
    const access_token = this.jwtService.sign(payload);

    return {
      access_token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
    };
  }

  async validateUser(userId: number) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('Пользователь не найден');
    }
    return {
      id: user.id,
      email: user.email,
      username: user.username,
    };
  }
}
