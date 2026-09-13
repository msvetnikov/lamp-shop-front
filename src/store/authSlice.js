import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { AUTH_BASE_URL, fetchJson } from '../api/client.js';

const AUTH_STORAGE_KEY = 'lamp-store-admin-auth';

function loadAuthState() {
    if (typeof window === 'undefined') {
        return { token: null, profile: null };
    }

    try {
        const stored = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) ?? 'null');
        if (!stored?.token || !(stored.expiresAt > Date.now())) {
            return { token: null, profile: null };
        }

        return {
            token: stored.token,
            expiresAt: stored.expiresAt,
            profile: stored.profile ?? null
        };
    } catch {
        return { token: null, profile: null };
    }
}

function saveAuthState(payload) {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
    } catch {
        // Ignore persistence failures.
    }
}

function clearAuthState() {
    if (typeof window === 'undefined') return;
    try {
        localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
        // Ignore persistence failures.
    }
}

function extractToken(data) {
    if (!data || typeof data !== 'object') return null;
    return (
        data.access_token ??
        data.accessToken ??
        data.token ??
        data.jwt ??
        data.id_token ??
        null
    );
}

export const login = createAsyncThunk(
    'auth/login',
    async ({ username, password }, { rejectWithValue }) => {
        try {
            const data = await fetchJson(`${AUTH_BASE_URL}/auth/login`, {
                method: 'POST',
                body: JSON.stringify({ username, password })
            });

            const token = extractToken(data);
            if (!token) {
                throw new Error('Сервис аутентификации не вернул JWT');
            }

            const profile = data.user ?? data.profile ?? { username };
            const session = { token, profile, expiresAt: Date.now() + data.expires_in * 1000 };
            saveAuthState(session);
            return session;
        } catch (error) {
            return rejectWithValue(error.message ?? 'Не удалось войти');
        }
    }
);

export const logout = createAsyncThunk('auth/logout', async () => {
    clearAuthState();
    return true;
});

const savedState = loadAuthState();

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        token: savedState.token,
        expiresAt: savedState.expiresAt,
        profile: savedState.profile,
        status: 'idle',
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(login.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.token = action.payload.token;
                state.expiresAt = action.payload.expiresAt;
                state.profile = action.payload.profile;
            })
            .addCase(login.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || 'Не удалось войти';
            })
            .addCase(logout.fulfilled, (state) => {
                state.token = null;
                state.expiresAt = null;
                state.profile = null;
                state.status = 'idle';
                state.error = null;
            });
    }
});

export default authSlice.reducer;
