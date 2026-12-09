import api from './api';

async function getInventory() {
  const response = await api.get('/inventory');
  return response.data;
}

async function getInventoryItem(id) {
  const response = await api.get(`/inventory/${id}`);
  return response.data;
}

async function createInventoryItem(formData) {
  const response = await api.post('/inventory', formData);
  return response.data;
}

async function updateInventoryItem(id, formData) {
  const response = await api.put(`/inventory/${id}`, formData);
  return response.data;
}

async function deleteInventoryItem(id) {
  const response = await api.delete(`/inventory/${id}`);
  return response.data;
}

function getInventoryImageUrl(id) {
  return `${import.meta.env.VITE_BACK_END_SERVER_URL}/inventory/${id}/image`;
}

export {
  getInventory,
  getInventoryItem,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  getInventoryImageUrl,
};