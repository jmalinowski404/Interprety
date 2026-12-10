import { API_URL, NO_RESPONSE } from './config';

export type FieldError = { field: string; message: string };

export class ApiError extends Error {
    constructor(
        public status: number,
        public detail: string,
        public errors: FieldError[] = []
    ) {
        super(detail);
    }
}

const TOKEN_KEY = 'token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

let unauthorizedHandler: (() => void) | null = null;
export const setUnauthorizedHandler = (handler: () => void) => {
    unauthorizedHandler = handler;
};

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
    if (!API_URL) {
        throw new ApiError(NO_RESPONSE, 'URL API nie jest zdefiniowany');
    }
    
    const headers = new Headers(options.headers);
    const token = getToken();

    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

    let response: Response;
    try {
        response = await fetch(`${API_URL}${path}`, { ...options, headers });
    } catch{
        throw new ApiError(NO_RESPONSE, 'Nie można połączyć się z serwerem. Sprawdź połączenie z internetem.');
    }

    if (response.ok) {
        return (await response.json()) as T;
    }

    const problem = await response.json().catch(() => null);

    if (response.status === 401 && token && unauthorizedHandler) {
        unauthorizedHandler();
    }
    
    throw new ApiError(
        response.status,
        problem?.detail ?? 'Wystąpił nieznany błąd.',
        problem?.errors ?? []
    );
}