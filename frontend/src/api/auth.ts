import { apiRequest } from './client';
import type { LoginResponse } from '../types/auth';

export const login = (credentials: { login: string, password: string }) =>
    apiRequest<LoginResponse>('/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
    });