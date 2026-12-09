import api from './api';

export async function getCategories() {
  try {
    const response = await api.get('/categories');
    return response.data;
  } catch (error) {
    return 'Error fetching categories';
  }
}

export async function getCategory(id) {
  try {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  } catch (error) {
    return 'Error fetching category';
  }
}

export async function createCategory(formData) {
  try {
    const response = await api.post('/categories', formData);
    return response.data;
  } catch (error) {
    return 'Error creating category';
  }
}

export async function updateCategory(id, formData) {
  try {
    const response = await api.put(`/categories/${id}`, formData);
    return response.data;
  } catch (error) {
    return 'Error updating category';
  }
}

export async function deleteCategory(id) {
  try {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  } catch (error) {
    return 'Error deleting category';
  }
}