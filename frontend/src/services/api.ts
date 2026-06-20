const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export interface Todo {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
}

export interface TodoCreate {
  title: string;
  description?: string;
  completed?: boolean;
}

export interface TodoUpdate {
  title?: string;
  description?: string;
  completed?: boolean;
}

export const api = {
  /**
   * Health check to test backend connection
   */
  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(API_URL.replace('/api/v1', '/'), {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      return response.ok;
    } catch {
      return false;
    }
  },

  /**
   * Fetch all todos
   */
  async getTodos(): Promise<Todo[]> {
    const response = await fetch(`${API_URL}/todos/`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) {
      throw new Error('Failed to fetch todos');
    }
    return response.json();
  },

  /**
   * Fetch a single todo by ID
   */
  async getTodo(id: number): Promise<Todo> {
    const response = await fetch(`${API_URL}/todos/${id}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch todo with id ${id}`);
    }
    return response.json();
  },

  /**
   * Create a new todo
   */
  async createTodo(todo: TodoCreate): Promise<Todo> {
    const response = await fetch(`${API_URL}/todos/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(todo),
    });
    if (!response.ok) {
      throw new Error('Failed to create todo');
    }
    return response.json();
  },

  /**
   * Update an existing todo
   */
  async updateTodo(id: number, todo: TodoUpdate): Promise<Todo> {
    const response = await fetch(`${API_URL}/todos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(todo),
    });
    if (!response.ok) {
      throw new Error(`Failed to update todo with id ${id}`);
    }
    return response.json();
  },

  /**
   * Delete a todo
   */
  async deleteTodo(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/todos/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`Failed to delete todo with id ${id}`);
    }
  },
};
