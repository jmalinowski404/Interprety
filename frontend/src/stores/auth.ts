import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { login as loginRequest } from '../api/auth';
import { clearToken, getToken, setToken } from '../api/client';
import type { Role, User } from '../types/auth';

const USER_KEY = 'user';

const loadUser = (): User | null => {
    try {
        const raw = localStorage.getItem(USER_KEY);
        return raw ? JSON.parse(raw) as User : null;
    } catch {
        return null;
    }
};

export const useAuthStore = defineStore('auth', () => {
    const token = ref<string | null>(getToken());
    const user = ref<User | null>(token.value ? loadUser() : null);
    
    const isLoggedIn = computed(() => token.value !== null && user.value !== null);
    const role = computed<Role | null>(() => user.value?.role ?? null);
    const isWorker = computed(() => role.value === "PRACOWNIK");
    const isClient = computed(() => role.value === "KLIENT");

    async function login(loginName: string, password: string) {
        logout();

        const response = await loginRequest({ login: loginName, password });

        setToken(response.accessToken);
        localStorage.setItem(USER_KEY, JSON.stringify(response.user));
        token.value = response.accessToken;
        user.value = response.user;
    }

    function logout() {
        clearToken();
        localStorage.removeItem(USER_KEY);
        token.value = null;
        user.value = null;
    }

    return { token, user, isLoggedIn, role, isWorker, isClient, login, logout };
});