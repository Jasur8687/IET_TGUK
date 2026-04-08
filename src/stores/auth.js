import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';

export const useAuthStore = defineStore('auth', () => {
    const user = ref(JSON.parse(localStorage.getItem('user')) || null);
    const token = ref(localStorage.getItem('token') || null);
    const router = useRouter();

    const isAuthenticated = computed(() => !!token.value);
    const isAdmin = computed(() => user.value?.role === 'admin');

    function setUser(userData, tokenData) {
        user.value = userData;
        token.value = tokenData;
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', tokenData);
    }

    function clearUser() {
        user.value = null;
        token.value = null;
        localStorage.removeItem('user');
        localStorage.removeItem('token');
    }

    async function login(username, password) {
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Login failed');
            }

            setUser(data.user, data.token);
            return true;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    async function register(username, password, name) {
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, name })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Registration failed');
            }

            setUser(data.user, data.token);
            return true;
        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        }
    }

    function logout() {
        clearUser();
        // Redirect handled by component or router usually, but safe to reload or push login here if needed
        // router.push('/login'); 
        window.location.href = '/login';
    }

    return {
        user,
        token,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout
    };
});
