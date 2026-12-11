<script setup lang="ts">
    import { ref } from 'vue';
    import { useAuthStore } from '@/stores/auth';
    import { useRouter, useRoute } from 'vue-router';
    import { ApiError } from '@/api/client';

    const auth = useAuthStore();
    const router = useRouter();
    const route = useRoute();

    const loginName = ref("");
    const password = ref("");
    const error = ref("");
    const loading = ref(false);

    const sessionExpired = route.query.expired === '1';

    const targetAfterLogin = () => {
        const redirect = route.query.redirect;
        return typeof redirect === "string" && redirect.startsWith("/") && redirect.startsWith("//")
            ? redirect
            : "/";
    };
    
    async function submit() {
        error.value = "";

        if (!loginName.value.trim() || !password.value) {
            error.value = "Podaj login i hasło.";
            return;
        }

        loading.value = true;

        try {
            await auth.login(loginName.value.trim(), password.value);
            await router.push(targetAfterLogin());
        } catch (err) {
            error.value = err instanceof ApiError ? err.detail : "Wystąpił nieoczekiwany błąd.";
        } finally {
            loading.value = false;
        }
    }
</script>

<template>
  <div class="row justify-content-center">
    <div class="col-12 col-md-6 col-lg-4">
      <h1 class="h3 mb-3">Logowanie</h1>

      <div v-if="sessionExpired" class="alert alert-warning">
        Sesja wygasła. Zaloguj się ponownie.
      </div>
      <div v-if="error" class="alert alert-danger">{{ error }}</div>

      <form @submit.prevent="submit" novalidate>
        <div class="mb-3">
          <label for="login" class="form-label">Login</label>
          <input id="login" v-model="loginName" class="form-control" autocomplete="username" />
        </div>
        <div class="mb-3">
          <label for="password" class="form-label">Hasło</label>
          <input id="password" v-model="password" type="password" class="form-control" autocomplete="current-password" />
        </div>
        <button type="submit" class="btn btn-primary w-100" :disabled="loading">
          {{ loading ? "Logowanie..." : "Zaloguj" }}
        </button>
      </form>
    </div>
  </div>
</template>