export type Role = "KLIENT" | "PRACOWNIK";

export interface User {
    id: string;
    login: string;
    role: Role;
}

export interface LoginResponse {
    accessToken: string;
    tokenType: string;
    expiresIn: number;
    user: User;
}