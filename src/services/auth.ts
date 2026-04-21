import api from './api';
import type { BaseResponse } from '../types/common';
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  RefreshTokenRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from '../types/auth';

export const authService = {
  login: (data: LoginRequest) =>
    api.post<BaseResponse<AuthResponse>>('/Auth/login', data),

  register: (data: RegisterRequest) =>
    api.post<BaseResponse<string>>('/Auth/register', data),

  refresh: (data: RefreshTokenRequest) =>
    api.post<BaseResponse<AuthResponse>>('/Auth/refresh', data),

  logout: (data: RefreshTokenRequest) =>
    api.post<BaseResponse<string>>('/Auth/logout', data),

  forgotPassword: (data: ForgotPasswordRequest) =>
    api.post<BaseResponse<string>>('/Auth/forgot-password', data),

  resetPassword: (data: ResetPasswordRequest) =>
    api.post<BaseResponse<string>>('/Auth/reset-password', data),
};
