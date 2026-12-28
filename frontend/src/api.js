const API_URL = import.meta.env.VITE_API_URL ||
    'http://localhost:3000/api';

export async function request(path, method = 'GET', data) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    if (data !== undefined) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(API_URL + path, options);

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || 'Request failed');
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}