import { authHeaders } from './auth';

const API_URL = '/projects';

export interface Project {
  id: number;
  name: string;
  description?: string;
  schema: string;
  userId: number;
  createdAt: string;
  updatedAt: string;
}

export const projectsApi = {

  async getAll(): Promise<Project[]> {
    const response = await fetch(API_URL, {
      method: 'GET',
      headers: authHeaders(),
    });

    if (!response.ok) {
      throw new Error('Ошибка при загрузке проектов');
    }

    return response.json();
  },

async getById(id: number): Promise<Project> {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'GET',
      headers: authHeaders(),
    });

    if (!response.ok) {
      throw new Error('Ошибка при загрузке проекта');
    }

    return response.json();
  },

async create(name: string, description: string, schema: string): Promise<Project> {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ name, description, schema }),
    });

    if (!response.ok) {
      throw new Error('Ошибка при создании проекта');
    }

    return response.json();
  },

async update(id: number, name: string, description: string, schema: string): Promise<Project> {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ name, description, schema }),
    });

    if (!response.ok) {
      throw new Error('Ошибка при обновлении проекта');
    }

    return response.json();
  },

async delete(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });

    if (!response.ok) {
      throw new Error('Ошибка при удалении проекта');
    }
  },
};
