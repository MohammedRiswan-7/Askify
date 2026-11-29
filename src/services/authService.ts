
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

export interface AuthUser {
  id: number;
  full_name: string;
  email: string;
}

interface AuthResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export const authService = {
  async register(
    fullName: string,
    email: string,
    password: string
  ): Promise<AuthUser> {
    if (!API_BASE_URL) {
      throw new Error('Backend is not configured.');
    }

    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        full_name: fullName,
        email,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || 'Registration failed.');
    }

    return data;
  },

  async login(
    email: string,
    password: string
  ): Promise<AuthResponse> {
    if (!API_BASE_URL) {
      throw new Error('Backend is not configured.');
    }

    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || 'Login failed.');
    }

    localStorage.setItem('askify_token', data.access_token);
    localStorage.setItem('askify_user', JSON.stringify(data.user));

    return data;
  },

  getToken(): string | null {
    return localStorage.getItem('askify_token');
  },

  getUser(): AuthUser | null {
    const user = localStorage.getItem('askify_user');

    return user ? JSON.parse(user) : null;
  },

  logout(): void {
    localStorage.removeItem('askify_token');
    localStorage.removeItem('askify_user');
  },
};
