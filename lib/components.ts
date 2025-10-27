const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export interface Component {
  id: number;
  name: string;
  description?: string;
  icon: string;
  category: string;
  tags: string[];
  blocks: any[];
  connections: any[];
  createdAt: string;
  updatedAt: string;
  userId: number;
}

export interface CreateComponentDto {
  name: string;
  description?: string;
  icon?: string;
  category?: string;
  tags?: string[];
  blocks: any[];
  connections: any[];
}

export interface UpdateComponentDto {
  name?: string;
  description?: string;
  icon?: string;
  category?: string;
  tags?: string[];
  blocks?: any[];
  connections?: any[];
}

class ComponentsApi {
  private getAuthHeaders() {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  async getAll(): Promise<Component[]> {
    const response = await fetch(`${API_BASE_URL}/components`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = 'Failed to fetch components';
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.message || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }
      throw new Error(`${errorMessage} (Status: ${response.status})`);
    }

    return response.json();
  }

  async getById(id: number): Promise<Component> {
    const response = await fetch(`${API_BASE_URL}/components/${id}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch component');
    }

    return response.json();
  }

  async create(data: CreateComponentDto): Promise<Component> {
    const response = await fetch(`${API_BASE_URL}/components`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = 'Failed to create component';
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.message || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }
      throw new Error(`${errorMessage} (Status: ${response.status})`);
    }

    return response.json();
  }

  async update(id: number, data: UpdateComponentDto): Promise<Component> {
    const response = await fetch(`${API_BASE_URL}/components/${id}`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update component');
    }

    return response.json();
  }

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/components/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete component');
    }
  }
}

export const componentsApi = new ComponentsApi();
