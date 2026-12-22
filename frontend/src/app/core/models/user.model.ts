export interface User {
  id: number;
  username: string;
  email: string;
  enabled: boolean;
  roles: Role[];
}

export interface Role {
  name: 'ROLE_ADMIN' | 'ROLE_USER';
}

export interface AuthResponse {
  token: string;
  username: string;
  roles: { authority: string }[];
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  email: string;
  password: string;
}