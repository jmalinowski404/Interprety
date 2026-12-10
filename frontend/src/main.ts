import { createApp } from 'vue'
import { createPinia } from 'pinia'

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap";

import App from './App.vue'
import router from './router'
import { setUnauthorizedHandler } from './api/client.ts';
import { useAuthStore } from './stores/auth.ts';

const app = createApp(App)

app.use(createPinia())
app.use(router)

setUnauthorizedHandler(() => {
    useAuthStore().logout();
    router.push({ name: 'login', query: { expired: '1' } });
});

app.mount('#app')
