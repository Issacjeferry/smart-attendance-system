import api from './api';

export const userService = {
  getAllUsers: (role?: string, search?: string) => {
    const params: Record<string, string> = {};
    if (role) params.role = role;
    if (search) params.search = search;
    return api.get('/users', { params });
  },
  getUserById: (id: number) => api.get(`/users/${id}`),
  getCurrentUser: () => api.get('/users/me'),
  updateUser: (id: number, data: Record<string, unknown>) => api.put(`/users/${id}`, data),
  deleteUser: (id: number) => api.delete(`/users/${id}`),
  bulkImport: (file: File) => {
    const data = new FormData();
    data.append('file', file);
    return api.post('/users/bulk-import', data);
  },
};
