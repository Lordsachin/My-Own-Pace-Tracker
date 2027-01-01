export interface AuthUser {
  id: number;
  email: string;
  created_at: string;
}

export interface AuthResponse {
  user: AuthUser;
}

export interface AuthErrorResponse {
  error: string;
}
