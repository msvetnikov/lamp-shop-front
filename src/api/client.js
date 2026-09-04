const DEFAULT_PRODUCTS_URL = 'http://localhost:8001';
const DEFAULT_ORDERS_URL = 'http://localhost:8002';
const DEFAULT_AUTH_URL = 'http://localhost:8000';

export const PRODUCTS_BASE_URL = import.meta.env.VITE_PRODUCTS_API_URL ?? DEFAULT_PRODUCTS_URL;
export const ORDERS_BASE_URL = import.meta.env.VITE_ORDERS_API_URL ?? DEFAULT_ORDERS_URL;
export const AUTH_BASE_URL = import.meta.env.VITE_AUTH_API_URL ?? DEFAULT_AUTH_URL;
export const STORE_TOKEN = import.meta.env.VITE_STORE_TOKEN ?? '';

class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

async function parseJson(response) {
    const text = await response.text();
    if (!text) return null;
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

export async function fetchJson(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers ?? {})
        }
    });

    const data = await parseJson(response);

    if (!response.ok) {
        const detail = data && typeof data === 'object' ? data.detail ?? data.message : null;
        const message =
            typeof detail === 'string'
                ? detail
                : detail
                    ? JSON.stringify(detail)
                    : response.statusText || 'Request failed';
        throw new ApiError(message, response.status);
    }

    return data;
}

export async function fetchJsonWithAuth(url, token, options = {}) {
    const headers = {
        ...(options.headers ?? {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {})
    };

    return fetchJson(url, {
        ...options,
        headers
    });
}
