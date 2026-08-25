const API_URL = 'http://localhost:5000/api';

export const getAuthToken = () => localStorage.getItem('token');

export const setAuthToken = (token: string) => localStorage.setItem('token', token);

export const removeAuthToken = () => localStorage.removeItem('token');

interface FetchOptions extends RequestInit {
    headers?: Record<string, string>;
}

export const api = {
    get: async (endpoint: string, options: FetchOptions = {}) => {
        const token = getAuthToken();
        const headers = {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        };
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            method: 'GET',
            headers,
        });
        return handleResponse(response);
    },

    post: async (endpoint: string, body: any, options: FetchOptions = {}) => {
        const token = getAuthToken();
        const headers = {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        };
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            method: 'POST',
            body: JSON.stringify(body),
            headers,
        });
        return handleResponse(response);
    },

    put: async (endpoint: string, body: any, options: FetchOptions = {}) => {
        const token = getAuthToken();
        const headers = {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        };
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            method: 'PUT',
            body: JSON.stringify(body),
            headers,
        });
        return handleResponse(response);
    },

    delete: async (endpoint: string, options: FetchOptions = {}) => {
        const token = getAuthToken();
        const headers = {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        };
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            method: 'DELETE',
            headers,
        });
        return handleResponse(response);
    },
};

const handleResponse = async (response: Response) => {
    const data = await response.json();
    if (!response.ok) {
        const error = new Error(data.error || 'Something went wrong');
        throw error;
    }
    return { data, error: null };
};
