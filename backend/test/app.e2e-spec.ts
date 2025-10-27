import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';
import { User } from '../src/auth/entities/user.entity';
import { Project } from '../src/projects/entities/project.entity';

describe('API Integration Tests', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    dataSource = moduleFixture.get<DataSource>(DataSource);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Очищаем базу данных перед каждым тестом
    await dataSource.getRepository(Project).clear();
    await dataSource.getRepository(User).clear();
  });

  describe('Auth Endpoints', () => {
    describe('POST /auth/register', () => {
      it('должен зарегистрировать нового пользователя', async () => {
        const registerData = {
          email: 'test@example.com',
          username: 'testuser',
          password: 'password123',
        };

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(registerData)
          .expect(201);

        expect(response.body).toHaveProperty('access_token');
        expect(response.body).toHaveProperty('user');
        expect(response.body.user.email).toBe(registerData.email);
        expect(response.body.user.username).toBe(registerData.username);
        expect(response.body.user).not.toHaveProperty('password');
      });

      it('должен вернуть ошибку при попытке регистрации с существующим email', async () => {
        const registerData = {
          email: 'test@example.com',
          username: 'testuser',
          password: 'password123',
        };

        // Сначала регистрируем пользователя
        await request(app.getHttpServer())
          .post('/auth/register')
          .send(registerData);

        // Пытаемся зарегистрировать с тем же email
        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(registerData)
          .expect(409);

        expect(response.body.message).toContain('уже существует');
      });

      it('должен вернуть ошибку при невалидных данных', async () => {
        const invalidData = {
          email: 'invalid-email',
          username: '',
          password: '123',
        };

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(invalidData)
          .expect(400);

        expect(response.body.message).toBeDefined();
      });
    });

    describe('POST /auth/login', () => {
      beforeEach(async () => {
        // Создаем тестового пользователя
        const registerData = {
          email: 'test@example.com',
          username: 'testuser',
          password: 'password123',
        };

        await request(app.getHttpServer())
          .post('/auth/register')
          .send(registerData);
      });

      it('должен войти с правильными учетными данными', async () => {
        const loginData = {
          email: 'test@example.com',
          password: 'password123',
        };

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send(loginData)
          .expect(200);

        expect(response.body).toHaveProperty('access_token');
        expect(response.body).toHaveProperty('user');
        expect(response.body.user.email).toBe(loginData.email);
      });

      it('должен вернуть ошибку при неверном пароле', async () => {
        const loginData = {
          email: 'test@example.com',
          password: 'wrongpassword',
        };

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send(loginData)
          .expect(401);

        expect(response.body.message).toContain('Неверный email или пароль');
      });

      it('должен вернуть ошибку при несуществующем email', async () => {
        const loginData = {
          email: 'nonexistent@example.com',
          password: 'password123',
        };

        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send(loginData)
          .expect(401);

        expect(response.body.message).toContain('Неверный email или пароль');
      });
    });
  });

  describe('Projects Endpoints', () => {
    let authToken: string;
    let userId: number;

    beforeEach(async () => {
      // Регистрируем пользователя и получаем токен
      const registerData = {
        email: 'test@example.com',
        username: 'testuser',
        password: 'password123',
      };

      const registerResponse = await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerData);

      authToken = registerResponse.body.access_token;
      userId = registerResponse.body.user.id;
    });

    describe('POST /projects', () => {
      it('должен создать новый проект', async () => {
        const projectData = {
          name: 'Test Project',
          description: 'Test Description',
          schema: JSON.stringify({ blocks: [], connections: [] }),
        };

        const response = await request(app.getHttpServer())
          .post('/projects')
          .set('Authorization', `Bearer ${authToken}`)
          .send(projectData)
          .expect(201);

        expect(response.body).toHaveProperty('id');
        expect(response.body.name).toBe(projectData.name);
        expect(response.body.description).toBe(projectData.description);
        expect(response.body.userId).toBe(userId);
      });

      it('должен вернуть ошибку без авторизации', async () => {
        const projectData = {
          name: 'Test Project',
          description: 'Test Description',
          schema: JSON.stringify({ blocks: [], connections: [] }),
        };

        await request(app.getHttpServer())
          .post('/projects')
          .send(projectData)
          .expect(401);
      });
    });

    describe('GET /projects', () => {
      beforeEach(async () => {
        // Создаем тестовые проекты
        const projects = [
          {
            name: 'Project 1',
            description: 'Description 1',
            schema: JSON.stringify({ blocks: [], connections: [] }),
          },
          {
            name: 'Project 2',
            description: 'Description 2',
            schema: JSON.stringify({ blocks: [], connections: [] }),
          },
        ];

        for (const project of projects) {
          await request(app.getHttpServer())
            .post('/projects')
            .set('Authorization', `Bearer ${authToken}`)
            .send(project);
        }
      });

      it('должен вернуть все проекты пользователя', async () => {
        const response = await request(app.getHttpServer())
          .get('/projects')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBe(2);
        expect(response.body[0]).toHaveProperty('id');
        expect(response.body[0]).toHaveProperty('name');
        expect(response.body[0]).toHaveProperty('userId');
      });

      it('должен вернуть ошибку без авторизации', async () => {
        await request(app.getHttpServer())
          .get('/projects')
          .expect(401);
      });
    });

    describe('GET /projects/:id', () => {
      let projectId: number;

      beforeEach(async () => {
        const projectData = {
          name: 'Test Project',
          description: 'Test Description',
          schema: JSON.stringify({ blocks: [], connections: [] }),
        };

        const response = await request(app.getHttpServer())
          .post('/projects')
          .set('Authorization', `Bearer ${authToken}`)
          .send(projectData);

        projectId = response.body.id;
      });

      it('должен вернуть проект по ID', async () => {
        const response = await request(app.getHttpServer())
          .get(`/projects/${projectId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body.id).toBe(projectId);
        expect(response.body.name).toBe('Test Project');
        expect(response.body.userId).toBe(userId);
      });

      it('должен вернуть ошибку для несуществующего проекта', async () => {
        await request(app.getHttpServer())
          .get('/projects/999')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(404);
      });

      it('должен вернуть ошибку без авторизации', async () => {
        await request(app.getHttpServer())
          .get(`/projects/${projectId}`)
          .expect(401);
      });
    });

    describe('PUT /projects/:id', () => {
      let projectId: number;

      beforeEach(async () => {
        const projectData = {
          name: 'Test Project',
          description: 'Test Description',
          schema: JSON.stringify({ blocks: [], connections: [] }),
        };

        const response = await request(app.getHttpServer())
          .post('/projects')
          .set('Authorization', `Bearer ${authToken}`)
          .send(projectData);

        projectId = response.body.id;
      });

      it('должен обновить проект', async () => {
        const updateData = {
          name: 'Updated Project',
          description: 'Updated Description',
        };

        const response = await request(app.getHttpServer())
          .put(`/projects/${projectId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send(updateData)
          .expect(200);

        expect(response.body.name).toBe(updateData.name);
        expect(response.body.description).toBe(updateData.description);
        expect(response.body.id).toBe(projectId);
      });

      it('должен вернуть ошибку для несуществующего проекта', async () => {
        const updateData = {
          name: 'Updated Project',
        };

        await request(app.getHttpServer())
          .put('/projects/999')
          .set('Authorization', `Bearer ${authToken}`)
          .send(updateData)
          .expect(404);
      });
    });

    describe('DELETE /projects/:id', () => {
      let projectId: number;

      beforeEach(async () => {
        const projectData = {
          name: 'Test Project',
          description: 'Test Description',
          schema: JSON.stringify({ blocks: [], connections: [] }),
        };

        const response = await request(app.getHttpServer())
          .post('/projects')
          .set('Authorization', `Bearer ${authToken}`)
          .send(projectData);

        projectId = response.body.id;
      });

      it('должен удалить проект', async () => {
        const response = await request(app.getHttpServer())
          .delete(`/projects/${projectId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body.message).toBe('Проект успешно удален');

        // Проверяем, что проект действительно удален
        await request(app.getHttpServer())
          .get(`/projects/${projectId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(404);
      });

      it('должен вернуть ошибку для несуществующего проекта', async () => {
        await request(app.getHttpServer())
          .delete('/projects/999')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(404);
      });
    });
  });
});
