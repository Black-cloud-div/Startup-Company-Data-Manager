/**
 * Centralized Axios API client.
 * All backend calls go through this module.
 */
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api/v1`
    : '/api/v1';

const api = axios.create({
    baseURL: BASE_URL,
    headers: { 'Content-Type': 'application/json' },
    timeout: 15000,
});

// ──────────────────────── Company API ──────────────────────────── //
export const companyApi = {
    getAll: (page = 1, pageSize = 10) =>
        api.get('/companies', { params: { page, page_size: pageSize } }),

    getById: (id) =>
        api.get(`/companies/${id}`),

    create: (data) =>
        api.post('/companies', data),

    update: (id, data) =>
        api.put(`/companies/${id}`, data),

    delete: (id) =>
        api.delete(`/companies/${id}`),
};

// ──────────────────────── Product API ──────────────────────────── //
export const productApi = {
    getAll: (params = {}) =>
        api.get('/products', { params }),

    getById: (id) =>
        api.get(`/products/${id}`),

    getByCompany: (companyId) =>
        api.get('/products', { params: { company_id: companyId } }),

    create: (data) =>
        api.post('/products', data),

    update: (id, data) =>
        api.put(`/products/${id}`, data),

    delete: (id) =>
        api.delete(`/products/${id}`),
};

export default api;
