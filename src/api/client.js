const DEFAULT_PRODUCTS_URL = 'http://localhost:8001';
const DEFAULT_ORDERS_URL = 'http://localhost:8002';

export const PRODUCTS_BASE_URL = import.meta.env.VITE_PRODUCTS_API_URL ?? DEFAULT_PRODUCTS_URL;
export const ORDERS_BASE_URL = import.meta.env.VITE_ORDERS_API_URL ?? DEFAULT_ORDERS_URL;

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
        const message =
            (data && typeof data === 'object' && (data.detail ?? data.message)) ||
            response.statusText ||
            'Request failed';
        throw new ApiError(message, response.status);
    }

    return data;
}
