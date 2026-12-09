import api from './api';

export async function getInventory() {
  try {
    const response = await api.get('/inventory');
    return response.data;
  } catch (error) {
    return 'Error fetching inventory';
  }
}

export async function getInventoryItem(id) {
  try {
    const response = await api.get(`/inventory/${id}`);
    return response.data;
  } catch (error) {
    return 'Error fetching inventory item';
  }
}

export async function createInventoryItem(formData) {
  try {
    const response = await api.post('/inventory', formData);
    return response.data;
  } catch (error) {
    return 'Error creating inventory item';
  }
}

export async function updateInventoryItem(id, formData) {
  try {
    const response = await api.put(`/inventory/${id}`, formData);
    return response.data;
  } catch (error) {
    return 'Error updating inventory item';
  }
}

export async function deleteInventoryItem(id) {
  try {
    const response = await api.delete(`/inventory/${id}`);
    return response.data;
  } catch (error) {
    return 'Error deleting inventory item';
  }
}

export function getInventoryImageUrl(id) {
  return `${import.meta.env.VITE_BACK_END_SERVER_URL}/inventory/${id}/image`;
}