import api from './api';

async function getCategories() {
  const response = await api.get('/categories');
  return response.data;
}

async function getCategory(id) {
  const response = await api.get(`/categories/${id}`);
  return response.data;
}

async function createCategory(formData) {
  const response = await api.post('/categories', formData);
  return response.data;
}

async function updateCategory(id, formData) {
  const response = await api.put(`/categories/${id}`, formData);
  return response.data;
}

async function deleteCategory(id) {
  const response = await api.delete(`/categories/${id}`);
  return response.data;
}

export {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};